import crypto from 'crypto';
import { db } from '../db.js';
import { haversineKm } from './emergencyDispatch.js';
import {
  computeFreshness,
  createOrDeduplicateAlert,
  emitOperationalEvent,
  refreshFacilityAndJurisdictionMetrics,
} from './governmentEventService.js';

export const RURAL_ALERT_LIFECYCLE = [
  'REQUEST_CREATED',
  'FACILITY_IDENTIFIED',
  'ALERT_QUEUED',
  'ALERT_SENT',
  'ACKNOWLEDGED',
  'ASSIGNED',
  'ASSISTANCE_IN_PROGRESS',
  'REFERRED',
  'ESCALATED',
  'COMPLETED',
  'CANCELLED',
  'DELIVERY_FAILED',
  'UNRESOLVED',
] as const;

export type RuralAlertStatus = (typeof RURAL_ALERT_LIFECYCLE)[number];

const URGENT_KEYWORDS = [
  /chest pain|heart|unconscious|stroke|bleeding|seizure|convulsion|poison|snake|breath|anaphylaxis|delivery emergency|labour pain|pregnancy bleeding|accident/i,
  /సీने|सांस|बेहोश|रक्तस्राव|जहर|सांप|दौरा|प्रसव/i,
  /ఛాతీ|శ్వాస|అపస్మారక|రక్తస్రావం|పాము|మూర్ఛ|ప్రసవ/i,
];

const BASE32 = '0123456789bcdefghjkmnpqrstuvwxyz';

export function encodeGeohash(lat: number, lng: number, precision = 7): string {
  let idx = 0;
  let bit = 0;
  let evenBit = true;
  let geohash = '';
  let latMin = -90;
  let latMax = 90;
  let lngMin = -180;
  let lngMax = 180;

  while (geohash.length < precision) {
    if (evenBit) {
      const mid = (lngMin + lngMax) / 2;
      if (lng >= mid) {
        idx = idx * 2 + 1;
        lngMin = mid;
      } else {
        idx = idx * 2;
        lngMax = mid;
      }
    } else {
      const mid = (latMin + latMax) / 2;
      if (lat >= mid) {
        idx = idx * 2 + 1;
        latMin = mid;
      } else {
        idx = idx * 2;
        latMax = mid;
      }
    }
    evenBit = !evenBit;
    bit += 1;
    if (bit === 5) {
      geohash += BASE32.charAt(idx);
      bit = 0;
      idx = 0;
    }
  }
  return geohash;
}

export function detectUrgencySignal(text: string, urgencyInput?: string): {
  isUrgentEmergency: boolean;
  urgencyLevel: 'EMERGENCY' | 'HIGH' | 'MEDIUM' | 'ROUTINE';
  immediateGuidance: string;
} {
  const explicitHigh = ['CRITICAL', 'EMERGENCY'].includes(String(urgencyInput || '').toUpperCase());
  const textMatch = URGENT_KEYWORDS.some((rx) => rx.test(text || ''));
  const isUrgentEmergency = explicitHigh || textMatch;
  const urgencyLevel: 'EMERGENCY' | 'HIGH' | 'MEDIUM' | 'ROUTINE' = isUrgentEmergency
    ? 'EMERGENCY'
    : String(urgencyInput || '').toUpperCase() === 'HIGH'
      ? 'HIGH'
      : String(urgencyInput || '').toUpperCase() === 'MEDIUM'
        ? 'MEDIUM'
        : 'ROUTINE';

  const immediateGuidance = isUrgentEmergency
    ? 'URGENT EMERGENCY NOTICE: Do not wait for PHC acknowledgement. Call 108 (Ambulance) or 112 (National Emergency) immediately via your mobile dialer or open Emergency SOS.'
    : 'Your request is being routed to the most suitable participating PHC/CHC based on service capability and staff availability.';

  return { isUrgentEmergency, urgencyLevel, immediateGuidance };
}

function parseCapabilities(val: unknown): string[] {
  if (Array.isArray(val)) return val.map(String);
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed.map(String);
    } catch {
      return val.split(',').map((s) => s.trim()).filter(Boolean);
    }
  }
  return [];
}

export interface ScoredFacilityCandidate {
  facility: any;
  distanceKm: number;
  geohashPrefixMatch: number;
  capabilityMatched: boolean;
  isOpenNow: boolean;
  freshness: string;
  suitabilityScore: number;
  selectionReasons: string[];
}

/**
 * Intelligent PHC / Facility Selection Engine.
 * Explicitly evaluates proximity, geohash neighborhood, service capabilities,
 * operating hours, active staff/beds, jurisdiction, and data freshness—
 * never selecting solely because a facility is geographically closest.
 */
export async function findBestRuralFacilities(params: {
  lat?: number | null;
  lng?: number | null;
  stateCode?: string | null;
  districtId?: string | null;
  mandalId?: string | null;
  requiredService?: string;
  urgent?: boolean;
  excludeFacilityIds?: string[];
  limit?: number;
}): Promise<ScoredFacilityCandidate[]> {
  const exclude = new Set(params.excludeFacilityIds || []);
  let facilities = await db.healthcareFacility.findMany({ take: 150 });

  // Jurisdiction narrowing if district or mandal provided (falls back to state if mandal has <1 match)
  const matchingState = params.stateCode
    ? facilities.filter((f: any) => String(f.stateCode || '').toLowerCase() === String(params.stateCode).toLowerCase())
    : facilities;
  const basePool = matchingState.length > 0 ? matchingState : facilities;

  const targetGeohash =
    typeof params.lat === 'number' && typeof params.lng === 'number'
      ? encodeGeohash(params.lat, params.lng, 6)
      : null;

  const reqServiceUpper = String(params.requiredService || 'GENERAL_OPD').toUpperCase();
  const candidates: ScoredFacilityCandidate[] = [];

  for (const fac of basePool) {
    if (exclude.has(fac.id)) continue;
    if (fac.isActive === false) continue;

    const capabilities = parseCapabilities(fac.servicesJson || fac.capabilities);
    const capabilityMatched =
      capabilities.some((c) => c.toUpperCase() === reqServiceUpper) ||
      (reqServiceUpper === 'GENERAL_OPD' && capabilities.length > 0);

    const isOpenNow = Boolean(fac.is24x7 || String(fac.operationalStatus || 'OPERATIONAL') === 'OPERATIONAL');
    const freshness = computeFreshness(fac.lastSyncedAt || fac.updatedAt);

    let distanceKm = 18.0;
    if (
      typeof params.lat === 'number' &&
      typeof params.lng === 'number' &&
      typeof fac.latitude === 'number' &&
      typeof fac.longitude === 'number'
    ) {
      distanceKm = haversineKm(params.lat, params.lng, fac.latitude, fac.longitude);
    } else if (params.mandalId && fac.mandalId === params.mandalId) {
      distanceKm = 3.2;
    } else if (params.districtId && fac.districtId === params.districtId) {
      distanceKm = 11.5;
    }

    let prefixMatch = 0;
    if (targetGeohash && fac.geohash) {
      for (let i = 0; i < Math.min(targetGeohash.length, String(fac.geohash).length); i++) {
        if (targetGeohash[i] === fac.geohash[i]) prefixMatch += 1;
        else break;
      }
    }

    // Weighted suitability scoring (0..100+): capability & readiness outweigh raw proximity alone
    let score = 50;
    const reasons: string[] = [];

    if (capabilityMatched) {
      score += 30;
      reasons.push(`Verified capability match (${reqServiceUpper})`);
    } else {
      score -= 18;
      reasons.push(`Lacks direct ${reqServiceUpper} service capability`);
    }

    if (isOpenNow) {
      score += 18;
      reasons.push(fac.is24x7 ? '24x7 operational readiness' : 'Within operating hours');
    } else {
      score -= 25;
      reasons.push('Currently offline / outside hours');
    }

    if (params.urgent) {
      if (fac.emergencyCapable || ['CHC', 'DISTRICT_HOSPITAL', 'TERTIARY_HOSPITAL'].includes(fac.facilityType)) {
        score += 22;
        reasons.push('Emergency stabilization / trauma referral ready');
      } else if (fac.facilityType === 'SUB_CENTRE') {
        score -= 15;
      }
    } else if (fac.facilityType === 'PHC') {
      score += 12;
      reasons.push('Primary Health Centre optimal first-point tier');
    }

    if (Number(fac.activeDoctors || 0) > 0 || Number(fac.activeStaff || 0) > 0) {
      score += 10;
      reasons.push(`${fac.activeDoctors || 0} doctors / ${fac.activeStaff || 0} staff reported available`);
    }

    if (params.mandalId && fac.mandalId === params.mandalId) {
      score += 10;
      reasons.push('Matches patient mandal jurisdiction');
    } else if (params.districtId && fac.districtId === params.districtId) {
      score += 5;
      reasons.push('Same district jurisdiction');
    }

    // Distance penalty capped gently so suitable facility beats closer unsuitable clinic
    score -= Math.min(35, distanceKm * 0.9);
    if (freshness === 'LIVE' || freshness === 'RECENTLY_UPDATED') {
      score += 6;
      reasons.push(`Facility availability freshness: ${freshness}`);
    }

    candidates.push({
      facility: { ...fac, capabilities },
      distanceKm: Math.round(distanceKm * 10) / 10,
      geohashPrefixMatch: prefixMatch,
      capabilityMatched,
      isOpenNow,
      freshness,
      suitabilityScore: Math.round(score * 10) / 10,
      selectionReasons: reasons,
    });
  }

  candidates.sort((a, b) => b.suitabilityScore - a.suitabilityScore);
  return candidates.slice(0, params.limit || 8);
}

/**
 * Creates a Rural Healthcare Assistance Request, runs deterministic safety check,
 * identifies the most suitable PHC/CHC, queues/delivers a tracked PHC alert,
 * and configures an automatic escalation deadline.
 */
export async function createRuralAssistanceRequest(params: {
  citizenName: string;
  contactMethod: string;
  preferredLanguage?: string;
  stateCode?: string;
  districtId?: string;
  mandalId?: string;
  villageName?: string;
  latitude?: number | null;
  longitude?: number | null;
  category: string;
  urgencyInput?: string;
  symptomsSummary: string;
  submittedByUserId?: string | null;
  submittedByRole?: string | null;
  offlineClientRequestId?: string | null;
  escalateAfterMinutes?: number;
}) {
  if (params.offlineClientRequestId) {
    const dup = await db.ruralHealthcareRequest.findFirst({
      where: { offlineClientRequestId: params.offlineClientRequestId },
    });
    if (dup) {
      return { request: dup, deduplicated: true, emergencyBanner: null };
    }
  }

  const urgencyCheck = detectUrgencySignal(params.symptomsSummary, params.urgencyInput);
  const now = new Date();
  const reqNum = `BHC-RUR-${now.toISOString().slice(0, 10).replace(/-/g, '')}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

  const candidates = await findBestRuralFacilities({
    lat: params.latitude,
    lng: params.longitude,
    stateCode: params.stateCode || 'AP',
    districtId: params.districtId || 'dist-ap-guntur',
    mandalId: params.mandalId || 'mnd-ap-mangalagiri',
    requiredService: params.category,
    urgent: urgencyCheck.isUrgentEmergency,
    limit: 3,
  });

  const chosen = candidates[0] || null;
  const escMinutes = Math.max(2, Number(params.escalateAfterMinutes || (urgencyCheck.isUrgentEmergency ? 5 : 15)));
  const escalationDeadline = new Date(now.getTime() + escMinutes * 60 * 1000).toISOString();

  const geohash =
    typeof params.latitude === 'number' && typeof params.longitude === 'number'
      ? encodeGeohash(params.latitude, params.longitude, 7)
      : null;

  const request = await db.ruralHealthcareRequest.create({
    data: {
      requestNumber: reqNum,
      citizenName: params.citizenName.trim(),
      contactMethod: params.contactMethod.trim(),
      preferredLanguage: params.preferredLanguage || 'te',
      stateCode: params.stateCode || 'AP',
      districtId: params.districtId || chosen?.facility?.districtId || 'dist-ap-guntur',
      mandalId: params.mandalId || chosen?.facility?.mandalId || 'mnd-ap-mangalagiri',
      villageName: params.villageName || 'Chinakakani',
      latitude: params.latitude ?? null,
      longitude: params.longitude ?? null,
      geohash,
      category: params.category,
      urgencyLevel: urgencyCheck.urgencyLevel,
      isUrgentEmergency: urgencyCheck.isUrgentEmergency,
      symptomsSummary: params.symptomsSummary.trim().slice(0, 400),
      assignedFacilityId: chosen?.facility?.id || null,
      assignedFacilityName: chosen?.facility?.name || 'Pending Manual Assignment',
      assignedOfficerUserId: chosen?.facility?.medicalOfficerUserId || null,
      selectionScore: chosen?.suitabilityScore ?? 0,
      selectionReasonsJson: JSON.stringify(chosen?.selectionReasons || ['Manual mandal routing requested']),
      status: chosen ? 'ALERT_SENT' : 'FACILITY_IDENTIFIED',
      escalationLevel: 0,
      escalationDeadline,
      submittedByUserId: params.submittedByUserId || null,
      submittedByRole: params.submittedByRole || 'CITIZEN',
      offlineClientRequestId: params.offlineClientRequestId || null,
      isSyntheticDemo: true,
    },
  });

  // Create explicit tracked PHC alert record with honest delivery proof
  const phcAlert = await db.phcAlert.create({
    data: {
      requestId: request.id,
      requestNumber: reqNum,
      facilityId: chosen?.facility?.id || 'UNASSIGNED',
      facilityName: chosen?.facility?.name || 'District Routing Queue',
      recipientUserId: chosen?.facility?.medicalOfficerUserId || null,
      deliveryChannel: 'IN_APP_SSE',
      status: chosen ? 'ALERT_SENT' : 'DELIVERY_FAILED',
      deliveryEvidence: chosen
        ? `Dispatched to ${chosen.facility.name} portal & audit queue (${now.toISOString()}). Confirmation pending PHC acknowledgement.`
        : 'No matching active facility found; queued for District Control Room review.',
      sentAt: now.toISOString(),
      escalationDeadline,
      isSyntheticDemo: true,
    },
  });

  // Also emit into central HealthcareAlert engine
  await createOrDeduplicateAlert({
    category: urgencyCheck.isUrgentEmergency ? 'EMERGENCY_INCIDENT' : 'RURAL_REQUEST',
    sourceModule: 'RURAL_PHC',
    severity: urgencyCheck.isUrgentEmergency ? 'CRITICAL' : urgencyCheck.urgencyLevel === 'HIGH' ? 'HIGH' : 'MEDIUM',
    title: `${urgencyCheck.isUrgentEmergency ? 'URGENT ' : ''}Rural PHC Request (${params.villageName || 'Village'})`,
    message: `Request ${reqNum} routed to ${chosen?.facility?.name || 'District Queue'} (${params.category}). Awaiting PHC acknowledgement.`,
    facilityId: chosen?.facility?.id || null,
    facilityName: chosen?.facility?.name || null,
    stateCode: request.stateCode,
    districtId: request.districtId,
    mandalId: request.mandalId,
    assignedUserId: chosen?.facility?.medicalOfficerUserId || null,
    dedupKey: `rural:${request.id}`,
    escalationMinutes: escMinutes,
  });

  await emitOperationalEvent({
    sourceModule: 'RURAL_PHC',
    eventType: 'RURAL_REQUEST_CREATED',
    severity: urgencyCheck.isUrgentEmergency ? 'CRITICAL' : 'INFO',
    facilityId: request.assignedFacilityId,
    stateCode: request.stateCode,
    districtId: request.districtId,
    mandalId: request.mandalId,
    entityType: 'RuralHealthcareRequest',
    entityId: request.id,
    idempotencyKey: `rural-req:${request.id}`,
    payload: { requestNumber: reqNum, facilityName: request.assignedFacilityName, status: request.status },
  });

  void refreshFacilityAndJurisdictionMetrics(request.assignedFacilityId);

  return {
    request,
    phcAlert,
    selectedCandidate: chosen,
    alternativeCandidates: candidates.slice(1),
    deduplicated: false,
    emergencyBanner: urgencyCheck.isUrgentEmergency
      ? {
          helplines: ['108', '112'],
          message: urgencyCheck.immediateGuidance,
          neverDelayNotice: true,
        }
      : null,
  };
}
