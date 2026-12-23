import { Router, Response } from 'express';
import { db, sendRouteError } from '../db.js';
import { authenticateToken, AuthenticatedRequest, hasJurisdictionAccess, requireRole } from '../middleware/auth.js';
import { createRuralAssistanceRequest, findBestRuralFacilities } from '../services/ruralPhcEngine.js';
import { emitOperationalEvent, recordGovAudit, refreshFacilityAndJurisdictionMetrics } from '../services/governmentEventService.js';

const router = Router();

const RURAL_STAFF_ROLES = [
  'PHC_MEDICAL_OFFICER',
  'CHC_MEDICAL_OFFICER',
  'MANDAL_HEALTH_OFFICER',
  'DISTRICT_MHO',
  'DISTRICT_HEALTH_ADMIN',
  'STATE_HEALTH_ADMIN',
  'NATIONAL_HEALTH_ADMIN',
  'ASHA_WORKER',
  'ANM_WORKER',
  'HOSPITAL_ADMIN',
  'DOCTOR',
  'CENTRAL_ADMIN',
];

// ============================================================================
// 1. INTELLIGENT NEARBY PHC / FACILITY DISCOVERY (GEOHASH + CAPABILITY + OPEN HOURS)
// ============================================================================
router.get('/facilities/nearby', async (req, res: Response): Promise<void> => {
  try {
    const lat = req.query.lat != null ? Number(req.query.lat) : null;
    const lng = req.query.lng != null ? Number(req.query.lng) : null;
    const stateCode = req.query.stateCode ? String(req.query.stateCode).toUpperCase() : 'AP';
    const districtId = req.query.districtId ? String(req.query.districtId) : null;
    const mandalId = req.query.mandalId ? String(req.query.mandalId) : null;
    const requiredService = String(req.query.service || req.query.category || 'GENERAL_OPD');
    const urgent = req.query.urgent === 'true';

    const candidates = await findBestRuralFacilities({
      lat: Number.isFinite(lat) ? lat : null,
      lng: Number.isFinite(lng) ? lng : null,
      stateCode,
      districtId,
      mandalId,
      requiredService,
      urgent,
      limit: 10,
    });

    res.json({
      success: true,
      selectionPolicy: 'Capability + Operating Hours + Jurisdiction + Data Freshness + Proximity (Never distance alone)',
      candidates,
    });
  } catch (err) {
    sendRouteError(res, err, 'Failed to locate suitable rural healthcare facilities.');
  }
});

// ============================================================================
// 2. LIST RURAL HEALTHCARE REQUESTS (SCOPED BY ROLE & JURISDICTION)
// ============================================================================
router.get('/requests', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const where: any = {};
    if (req.query.stateCode) where.stateCode = String(req.query.stateCode).toUpperCase();
    if (req.query.districtId) where.districtId = String(req.query.districtId);
    if (req.query.mandalId) where.mandalId = String(req.query.mandalId);
    if (req.query.status) where.status = String(req.query.status);

    let rows = await db.ruralHealthcareRequest.findMany({ where, orderBy: { createdAt: 'desc' }, take: 150 });
    const role = req.user!.role;

    if (role === 'PATIENT') {
      rows = rows.filter((r: any) => r.submittedByUserId === req.user!.id);
    } else if (!['CENTRAL_ADMIN', 'NATIONAL_HEALTH_ADMIN', 'GOVT_HEALTHCARE_AUDITOR'].includes(role)) {
      rows = rows.filter((r: any) =>
        hasJurisdictionAccess(req.user!, {
          state: r.stateCode,
          district: r.districtId,
          mandal: r.mandalId,
          facilityId: r.assignedFacilityId,
        }) || r.submittedByUserId === req.user!.id
      );
    }

    const acked = rows.filter((r: any) => r.acknowledgedAt && r.createdAt);
    const avgAckMins = acked.length
      ? Math.round((acked.reduce((s: number, r: any) => s + Math.max(1, (new Date(r.acknowledgedAt).getTime() - new Date(r.createdAt).getTime()) / 60000), 0) / acked.length) * 10) / 10
      : null;

    res.json({
      success: true,
      total: rows.length,
      metrics: {
        pendingAckCount: rows.filter((r: any) => ['ALERT_SENT', 'ALERT_QUEUED', 'FACILITY_IDENTIFIED'].includes(r.status)).length,
        escalatedCount: rows.filter((r: any) => r.status === 'ESCALATED' || Number(r.escalationLevel || 0) > 0).length,
        completedCount: rows.filter((r: any) => r.status === 'COMPLETED').length,
        avgAckMins,
      },
      requests: rows,
    });
  } catch (err) {
    sendRouteError(res, err, 'Failed to fetch rural healthcare assistance requests.');
  }
});

// ============================================================================
// 3. CREATE RURAL HEALTHCARE ASSISTANCE REQUEST + PHC ALERT
// ============================================================================
router.post('/requests', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const b = req.body || {};
    if (!b.citizenName || !b.contactMethod || !b.category || !b.symptomsSummary) {
      res.status(400).json({
        success: false,
        message: 'citizenName, contactMethod, category, and symptomsSummary are required.',
      });
      return;
    }

    const outcome = await createRuralAssistanceRequest({
      citizenName: String(b.citizenName),
      contactMethod: String(b.contactMethod),
      preferredLanguage: b.preferredLanguage ? String(b.preferredLanguage) : 'te',
      stateCode: b.stateCode ? String(b.stateCode).toUpperCase() : 'AP',
      districtId: b.districtId ? String(b.districtId) : 'dist-ap-guntur',
      mandalId: b.mandalId ? String(b.mandalId) : 'mnd-ap-mangalagiri',
      villageName: b.villageName ? String(b.villageName) : 'Chinakakani',
      latitude: b.latitude != null ? Number(b.latitude) : null,
      longitude: b.longitude != null ? Number(b.longitude) : null,
      category: String(b.category),
      urgencyInput: b.urgencyLevel ? String(b.urgencyLevel) : undefined,
      symptomsSummary: String(b.symptomsSummary),
      submittedByUserId: req.user!.id,
      submittedByRole: req.user!.role,
      offlineClientRequestId: b.offlineClientRequestId ? String(b.offlineClientRequestId) : null,
      escalateAfterMinutes: b.escalateAfterMinutes ? Number(b.escalateAfterMinutes) : undefined,
    });

    await recordGovAudit({
      userId: req.user!.id,
      userRole: req.user!.role,
      action: 'RURAL_REQUEST_SUBMITTED',
      resource: 'RuralHealthcareRequest',
      resourceId: outcome.request.id,
      stateCode: outcome.request.stateCode,
      districtId: outcome.request.districtId,
      details: { requestNumber: outcome.request.requestNumber, assignedFacility: outcome.request.assignedFacilityName },
    });

    res.status(outcome.deduplicated ? 200 : 201).json({
      success: true,
      ...outcome,
    });
  } catch (err) {
    sendRouteError(res, err, 'Failed to submit rural healthcare request.');
  }
});

// ============================================================================
// 4. REQUEST DETAILS + LIFECYCLE TRANSITIONS (ACK / ASSIGN / REFER / ESCALATE / COMPLETE)
// ============================================================================
router.get('/requests/:requestId', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const request = await db.ruralHealthcareRequest.findUnique({ where: { id: req.params.requestId } });
    if (!request) {
      res.status(404).json({ success: false, message: 'Rural request not found.' });
      return;
    }

    const isOwner = request.submittedByUserId === req.user!.id;
    const isAdmin = ['CENTRAL_ADMIN', 'NATIONAL_HEALTH_ADMIN', 'GOVT_HEALTHCARE_AUDITOR'].includes(req.user!.role);
    if (!isOwner && !isAdmin && !hasJurisdictionAccess(req.user!, { state: request.stateCode, district: request.districtId, mandal: request.mandalId, facilityId: request.assignedFacilityId })) {
      res.status(403).json({ success: false, message: 'Forbidden: Out of jurisdiction for rural request.' });
      return;
    }

    const [alerts, escalations, referrals] = await Promise.all([
      db.phcAlert.findMany({ where: { requestId: request.id }, orderBy: { sentAt: 'desc' }, take: 20 }),
      db.ruralRequestEscalation.findMany({ where: { requestId: request.id }, orderBy: { escalatedAt: 'desc' }, take: 20 }),
      db.healthcareReferral.findMany({ where: { requestId: request.id }, orderBy: { createdAt: 'desc' }, take: 20 }),
    ]);

    res.json({ success: true, request, phcAlerts: alerts, escalations, referrals });
  } catch (err) {
    sendRouteError(res, err, 'Failed to retrieve rural request details.');
  }
});

router.post(
  '/requests/:requestId/acknowledge',
  authenticateToken,
  requireRole(RURAL_STAFF_ROLES),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const existing = await db.ruralHealthcareRequest.findUnique({ where: { id: req.params.requestId } });
      if (!existing) {
        res.status(404).json({ success: false, message: 'Rural request not found.' });
        return;
      }
      if (!hasJurisdictionAccess(req.user!, { state: existing.stateCode, district: existing.districtId, mandal: existing.mandalId, facilityId: existing.assignedFacilityId })) {
        res.status(403).json({ success: false, message: 'Forbidden: Cannot acknowledge request outside your jurisdiction.' });
        return;
      }

      const nowIso = new Date().toISOString();
      const updated = await db.ruralHealthcareRequest.update({
        where: { id: existing.id },
        data: {
          status: 'ACKNOWLEDGED',
          acknowledgedAt: nowIso,
          acknowledgedByUserId: req.user!.id,
          acknowledgedByName: req.user!.fullName,
        },
      });

      await db.phcAcknowledgement.create({
        data: {
          requestId: existing.id,
          facilityId: existing.assignedFacilityId || 'UNSPECIFIED',
          acknowledgedByUserId: req.user!.id,
          acknowledgedByName: req.user!.fullName,
          notes: String(req.body?.notes || 'Acknowledged by PHC/District Officer'),
          acknowledgedAt: nowIso,
          isSyntheticDemo: true,
        },
      });

      await emitOperationalEvent({
        sourceModule: 'RURAL_PHC',
        eventType: 'PHC_REQUEST_ACKNOWLEDGED',
        severity: 'INFO',
        facilityId: existing.assignedFacilityId,
        stateCode: existing.stateCode,
        districtId: existing.districtId,
        mandalId: existing.mandalId,
        entityType: 'RuralHealthcareRequest',
        entityId: existing.id,
        idempotencyKey: `rur-ack:${existing.id}:${nowIso}`,
        payload: { requestNumber: existing.requestNumber, officer: req.user!.fullName },
      });

      res.json({ success: true, request: updated });
    } catch (err) {
      sendRouteError(res, err, 'Failed to acknowledge PHC alert.');
    }
  }
);

router.post(
  '/requests/:requestId/assign',
  authenticateToken,
  requireRole(RURAL_STAFF_ROLES),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const existing = await db.ruralHealthcareRequest.findUnique({ where: { id: req.params.requestId } });
      if (!existing) {
        res.status(404).json({ success: false, message: 'Rural request not found.' });
        return;
      }

      const workerName = String(req.body?.workerName || 'Padmavathi Devi (ASHA)');
      const updated = await db.ruralHealthcareRequest.update({
        where: { id: existing.id },
        data: {
          status: 'ASSIGNED',
          assignedWorkerName: workerName,
          assignedOfficerUserId: req.body?.workerUserId || req.user!.id,
        },
      });

      await emitOperationalEvent({
        sourceModule: 'RURAL_PHC',
        eventType: 'RURAL_WORKER_ASSIGNED',
        facilityId: existing.assignedFacilityId,
        stateCode: existing.stateCode,
        districtId: existing.districtId,
        entityType: 'RuralHealthcareRequest',
        entityId: existing.id,
        idempotencyKey: `rur-assign:${existing.id}:${Date.now()}`,
        payload: { requestNumber: existing.requestNumber, workerName },
      });

      res.json({ success: true, request: updated });
    } catch (err) {
      sendRouteError(res, err, 'Failed to assign healthcare worker.');
    }
  }
);

router.post(
  '/requests/:requestId/refer',
  authenticateToken,
  requireRole(RURAL_STAFF_ROLES),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const existing = await db.ruralHealthcareRequest.findUnique({ where: { id: req.params.requestId } });
      if (!existing) {
        res.status(404).json({ success: false, message: 'Rural request not found.' });
        return;
      }

      const { targetFacilityId, targetFacilityName, reason } = req.body || {};
      const referral = await db.healthcareReferral.create({
        data: {
          requestId: existing.id,
          fromFacilityId: existing.assignedFacilityId || 'PHC',
          toFacilityId: targetFacilityId || 'fac-chc-mangalagiri',
          toFacilityName: targetFacilityName || 'CHC Mangalagiri Area Hospital',
          reason: String(reason || 'Higher specialty / emergency evaluation required'),
          referredByUserId: req.user!.id,
          referredByName: req.user!.fullName,
          status: 'REFERRED',
          isSyntheticDemo: true,
        },
      });

      const updated = await db.ruralHealthcareRequest.update({
        where: { id: existing.id },
        data: { status: 'REFERRED' },
      });

      res.json({ success: true, request: updated, referral });
    } catch (err) {
      sendRouteError(res, err, 'Failed to record facility referral.');
    }
  }
);

router.post(
  '/requests/:requestId/escalate',
  authenticateToken,
  requireRole(RURAL_STAFF_ROLES),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const existing = await db.ruralHealthcareRequest.findUnique({ where: { id: req.params.requestId } });
      if (!existing) {
        res.status(404).json({ success: false, message: 'Rural request not found.' });
        return;
      }

      const reason = String(req.body?.reason || 'PHC acknowledgement timeout or clinical severity escalation');
      const nextBest = await findBestRuralFacilities({
        lat: existing.latitude,
        lng: existing.longitude,
        stateCode: existing.stateCode,
        districtId: existing.districtId,
        requiredService: existing.category,
        urgent: true,
        excludeFacilityIds: existing.assignedFacilityId ? [existing.assignedFacilityId] : [],
        limit: 1,
      });
      const fallbackFac = nextBest[0]?.facility || null;
      const nowIso = new Date().toISOString();

      await db.ruralRequestEscalation.create({
        data: {
          requestId: existing.id,
          fromFacilityId: existing.assignedFacilityId,
          toFacilityId: fallbackFac?.id || 'DISTRICT_MHO',
          toFacilityName: fallbackFac?.name || 'District Medical & Health Officer',
          reason,
          escalatedByUserId: req.user!.id,
          escalatedAt: nowIso,
          isSyntheticDemo: true,
        },
      });

      const updated = await db.ruralHealthcareRequest.update({
        where: { id: existing.id },
        data: {
          status: 'ESCALATED',
          escalationLevel: Number(existing.escalationLevel || 0) + 1,
          ...(fallbackFac ? { assignedFacilityId: fallbackFac.id, assignedFacilityName: fallbackFac.name } : {}),
        },
      });

      res.json({ success: true, request: updated, escalatedTo: fallbackFac?.name || 'District MHO Authority' });
    } catch (err) {
      sendRouteError(res, err, 'Failed to escalate rural request.');
    }
  }
);

router.post(
  '/requests/:requestId/complete',
  authenticateToken,
  requireRole(RURAL_STAFF_ROLES),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const existing = await db.ruralHealthcareRequest.findUnique({ where: { id: req.params.requestId } });
      if (!existing) {
        res.status(404).json({ success: false, message: 'Rural request not found.' });
        return;
      }

      const nowIso = new Date().toISOString();
      const updated = await db.ruralHealthcareRequest.update({
        where: { id: existing.id },
        data: {
          status: 'COMPLETED',
          completedAt: nowIso,
          resolutionNotes: String(req.body?.notes || 'Assistance & clinical follow-up completed cleanly.'),
        },
      });

      void refreshFacilityAndJurisdictionMetrics(existing.assignedFacilityId);
      res.json({ success: true, request: updated });
    } catch (err) {
      sendRouteError(res, err, 'Failed to complete rural request.');
    }
  }
);

// ============================================================================
// 5. ASHA & ANM COMMUNITY HEALTH WORKSPACE + OFFLINE SYNC QUEUE
// ============================================================================
router.get(
  '/asha/workspace',
  authenticateToken,
  requireRole(['ASHA_WORKER', 'ANM_WORKER', 'PHC_MEDICAL_OFFICER', 'DISTRICT_MHO', 'MANDAL_HEALTH_OFFICER', 'CENTRAL_ADMIN']),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const [visits, villages, ruralReqs] = await Promise.all([
        db.communityHealthVisit.findMany({ orderBy: { createdAt: 'desc' }, take: 100 }),
        db.villageRecord.findMany({ where: { stateCode: req.user!.scopeState || 'AP' }, take: 40 }),
        db.ruralHealthcareRequest.findMany({ orderBy: { createdAt: 'desc' }, take: 50 }),
      ]);

      const scopedVisits =
        req.user!.role === 'ASHA_WORKER' || req.user!.role === 'ANM_WORKER'
          ? visits.filter((v: any) => !v.workerUserId || v.workerUserId === req.user!.id || v.villageName === req.user!.scopeVillage)
          : visits;

      res.json({
        success: true,
        worker: {
          id: req.user!.id,
          name: req.user!.fullName,
          role: req.user!.role,
          assignedVillage: req.user!.scopeVillage || 'Chinakakani',
          assignedMandal: req.user!.scopeMandal || 'mnd-ap-mangalagiri',
          phcId: req.user!.scopeFacilityId || 'fac-phc-chinakakani',
        },
        villages,
        visits: scopedVisits,
        nearbyRequests: ruralReqs.slice(0, 15),
      });
    } catch (err) {
      sendRouteError(res, err, 'Failed to load ASHA/ANM workspace.');
    }
  }
);

router.post(
  '/asha/visits',
  authenticateToken,
  requireRole(['ASHA_WORKER', 'ANM_WORKER', 'PHC_MEDICAL_OFFICER', 'CENTRAL_ADMIN']),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const b = req.body || {};
      if (!b.citizenFirstName || !b.visitCategory) {
        res.status(400).json({ success: false, message: 'citizenFirstName and visitCategory are required.' });
        return;
      }
      if (b.offlineClientVisitId) {
        const dup = await db.communityHealthVisit.findFirst({ where: { offlineClientVisitId: String(b.offlineClientVisitId) } });
        if (dup) {
          res.json({ success: true, visit: dup, deduplicated: true });
          return;
        }
      }

      const visit = await db.communityHealthVisit.create({
        data: {
          workerUserId: req.user!.id,
          workerName: req.user!.fullName,
          villageName: String(b.villageName || req.user!.scopeVillage || 'Chinakakani'),
          householdCode: String(b.householdCode || `HH-${Date.now().toString().slice(-4)}`),
          citizenFirstName: String(b.citizenFirstName),
          visitCategory: String(b.visitCategory),
          bpReading: b.bpReading ? String(b.bpReading) : null,
          notes: String(b.notes || ''),
          visitStatus: String(b.visitStatus || 'COMPLETED'),
          syncStatus: 'SYNCED',
          offlineClientVisitId: b.offlineClientVisitId ? String(b.offlineClientVisitId) : null,
          stateCode: req.user!.scopeState || 'AP',
          districtId: req.user!.scopeDistrict || 'dist-ap-guntur',
          mandalId: req.user!.scopeMandal || 'mnd-ap-mangalagiri',
          isSyntheticDemo: true,
        },
      });

      res.status(201).json({ success: true, visit, deduplicated: false });
    } catch (err) {
      sendRouteError(res, err, 'Failed to record ASHA/ANM household visit.');
    }
  }
);

router.post(
  '/asha/sync',
  authenticateToken,
  requireRole(['ASHA_WORKER', 'ANM_WORKER', 'PATIENT', 'PHC_MEDICAL_OFFICER', 'CENTRAL_ADMIN']),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const items = Array.isArray(req.body?.items) ? req.body.items : [];
      const results: any[] = [];
      for (const item of items.slice(0, 25)) {
        if (item.kind === 'RURAL_REQUEST') {
          const r = await createRuralAssistanceRequest({
            citizenName: String(item.payload?.citizenName || req.user!.fullName),
            contactMethod: String(item.payload?.contactMethod || '+91 98480 00000'),
            preferredLanguage: String(item.payload?.preferredLanguage || 'te'),
            villageName: String(item.payload?.villageName || 'Chinakakani'),
            category: String(item.payload?.category || 'GENERAL_OPD'),
            symptomsSummary: String(item.payload?.symptomsSummary || 'Synced offline community health request'),
            submittedByUserId: req.user!.id,
            submittedByRole: req.user!.role,
            offlineClientRequestId: String(item.clientId),
          });
          results.push({ clientId: item.clientId, status: r.deduplicated ? 'DEDUPLICATED' : 'SYNCED', serverRef: r.request.requestNumber });
        } else if (item.kind === 'HOUSEHOLD_VISIT') {
          const existing = await db.communityHealthVisit.findFirst({ where: { offlineClientVisitId: String(item.clientId) } });
          if (existing) {
            results.push({ clientId: item.clientId, status: 'DEDUPLICATED', serverRef: existing.id });
          } else {
            const v = await db.communityHealthVisit.create({
              data: {
                workerUserId: req.user!.id,
                workerName: req.user!.fullName,
                villageName: String(item.payload?.villageName || 'Chinakakani'),
                householdCode: String(item.payload?.householdCode || 'HH-OFFLINE'),
                citizenFirstName: String(item.payload?.citizenFirstName || 'Citizen'),
                visitCategory: String(item.payload?.visitCategory || 'CHRONIC_FOLLOWUP'),
                notes: String(item.payload?.notes || ''),
                visitStatus: 'COMPLETED',
                syncStatus: 'SYNCED',
                offlineClientVisitId: String(item.clientId),
                stateCode: req.user!.scopeState || 'AP',
                districtId: req.user!.scopeDistrict || 'dist-ap-guntur',
                mandalId: req.user!.scopeMandal || 'mnd-ap-mangalagiri',
                isSyntheticDemo: true,
              },
            });
            results.push({ clientId: item.clientId, status: 'SYNCED', serverRef: v.id });
          }
        }
      }
      res.json({ success: true, syncedCount: results.length, results });
    } catch (err) {
      sendRouteError(res, err, 'Offline synchronization failed.');
    }
  }
);

export default router;
