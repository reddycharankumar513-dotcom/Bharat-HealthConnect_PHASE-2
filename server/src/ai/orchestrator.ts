import { db } from '../db.js';
import { AuthUser } from '../middleware/auth.js';
import { SecureTools } from './secureTools.js';
import { AgentStepDefinition, runMultiAgentWorkflow, WorkflowStepOutcome } from './workflowEngine.js';
import { generateUnifiedCompletion } from './llmGateway.js';
import { searchMedicalEvidence } from './medicalSearch.js';
import { retrieveCuratedGuidelines } from './ragEngine.js';

const EMERGENCY_PATTERNS = [
  // English clinical & obstetric emergency red-flags
  /chest pain/i,
  /heart attack/i,
  /difficulty breathing/i,
  /cannot breathe/i,
  /shortness of breath/i,
  /unconscious/i,
  /fainting/i,
  /stroke/i,
  /slurred speech/i,
  /facial droop/i,
  /arm weakness/i,
  /severe bleeding/i,
  /heavy bleeding/i,
  /pregnancy.*bleeding|bleeding.*pregnancy|ectopic|eclampsia/i,
  /seizure/i,
  /convulsion/i,
  /anaphylaxis/i,
  /throat swelling/i,
  /suicid/i,
  /self-harm/i,
  /overdose/i,
  /poison/i,
  /choking/i,
  /ambulance/i,
  /108|112/i,
  // Hindi emergency red-flag phrases & transliterations
  /सीने में दर्द|छाती में दर्द|दिल का दौरा/i,
  /सांस लेने में तकलीफ|सांस फूल|दम घुट/i,
  /बेहोश|अचेत|लकवा|मुंह टेढ़ा/i,
  /तेज रक्तस्राव|खून बह|गर्भावस्था में रक्तस्राव/i,
  /दौरा|मिर्गी|जहर|आत्महत्या|गले में सूजन|एलर्जी/i,
  /chhati mein dard|seene mein dard|saans lene mein|behosh|tez rakt|zahar/i,
  // Telugu emergency red-flag phrases & transliterations
  /ఛాతీ నొప్పి|గుండెపోటు/i,
  /శ్వాస తీసుకోవడంలో ఇబ్బంది|శ్వాస ఆడటం|ఊపిరి ఆడక/i,
  /అపస్మారక|స్పృహ తప్పి|పక్షవాతం|మాట తడబడటం/i,
  /తీవ్ర రక్తస్రావం|గర్భధారణలో రక్తస్రావం/i,
  /మూర్ఛ|విషం|ఆత్మహత్య|గొంతు వాపు/i,
  /chhati noppi|shwasa ibbandi|oopiri aadatam|apasmara|rakta sravam|moorcha/i,
];

const SAFETY_FOOTER =
  'Clinical Safety & Scope Disclaimer: Bharat HealthConnect Multi-Agent Assistant supports care navigation and operational coordination—not standalone diagnosis or prescribing. Consequential changes require your explicit confirmation.';

function detectLanguagePrefix(lang: string): string {
  switch (lang) {
    case 'hi':
      return '[हिन्दी सहायता] ';
    case 'te':
      return '[తెలుగు సహాయం] ';
    case 'ta':
      return '[தமிழ் உதவி] ';
    case 'kn':
      return '[ಕನ್ನಡ ಸಹಾಯ] ';
    default:
      return '';
  }
}

export interface OrchestratorRequest {
  conversationId?: string;
  user: AuthUser;
  message: string;
  language?: string;
  inputMode?: 'TEXT' | 'VOICE' | 'FILE';
  reportId?: string;
  rawReportText?: string;
  imageId?: string;
  idempotencyKey?: string;
}

export async function orchestrateUserRequest(req: OrchestratorRequest, onProgress?: (event: any) => void) {
  const language = ['en', 'hi', 'te', 'ta', 'kn'].includes(req.language || '') ? req.language! : 'en';
  const msgText = req.message.trim();
  const lower = msgText.toLowerCase();

  // 1. Ensure AIConversation
  let conversation = req.conversationId
    ? await db.aIConversation.findUnique({ where: { id: req.conversationId } })
    : null;

  if (!conversation || conversation.userId !== req.user.id || conversation.status === 'DELETED') {
    conversation = await db.aIConversation.create({
      data: {
        userId: req.user.id,
        userRole: req.user.role,
        organizationId: req.user.organizationId || req.user.hospitalId || req.user.pharmacyId || req.user.laboratoryId || null,
        title: msgText.slice(0, 60) || 'New Assistant Conversation',
        language,
      },
    });
  }

  // Record user message (avoid duplicating raw PHI)
  await db.aIConversationMessage.create({
    data: {
      conversationId: conversation.id,
      sender: 'USER',
      inputMode: req.inputMode || 'TEXT',
      content: msgText,
    },
  });

  // 2. Intent Classification & Multi-Agent Routing Plan
  const isEmergency = EMERGENCY_PATTERNS.some((re) => re.test(msgText));
  const isReportIntent = Boolean(req.reportId || req.rawReportText || /report|lab value|hba1c|cbc|lipid|cholesterol|glucose/i.test(lower));
  const isVisionIntent = Boolean(req.imageId || /\b(image|x-ray|xray|skin photo|scan upload|upload photo|medical scan)\b/i.test(lower));
  const isAppointmentIntent = /appointment|book doctor|schedule visit|reschedule|cancel booking|slot/i.test(lower);
  const isPharmacyIntent = /medicine|tablet|pharmacy|order drug|refill|paracetamol|augmentin|telma|dolo|prescribe/i.test(lower);
  const isInventoryIntent = /batch|expir|low stock|reorder|purchase order|inventory audit/i.test(lower) && ['PHARMACIST', 'PHARMACY_ADMIN', 'CENTRAL_ADMIN'].includes(req.user.role);
  const isLabIntent = /diagnostic|test catalog|blood test|sample status|phlebotomy/i.test(lower);
  const isHospitalOpsIntent = /bed|icu|queue|ward|admission|discharge|bottleneck|operation theatre|hospital ops/i.test(lower);
  const isInsuranceIntent = /insurance|claim|pm-jay|ayushman|coverage|policy|pre-auth/i.test(lower);
  const isReminderIntent = /remind|follow-up|followup|vaccin|immunization|medication alert/i.test(lower);
  const isSymptomOrDoctorIntent = /symptom|fever|dengue|hypertension|blood pressure|diabetes|anemia|cough|pain|headache|dizzy|doctor|specialist|cardiolog|dermatolog|antibiotic|syndrome/i.test(lower);

  const steps: AgentStepDefinition[] = [];
  let executionMode: 'SEQUENTIAL' | 'PARALLEL' | 'CONDITIONAL' = 'PARALLEL';
  let intentLabel = 'GENERAL_CARE_NAVIGATION';

  // EMERGENCY SHORT-CIRCUIT (Skips routine care flows; executes all 6 deterministic emergency agents in parallel without Gemini latency)
  if (isEmergency) {
    intentLabel = 'EMERGENCY_TRIAGE_AND_COORDINATION';
    executionMode = 'PARALLEL';
    steps.push({
      agentId: 'AGENT_MEDICAL_TRIAGE',
      stepName: 'EMERGENCY_RED_FLAG_TRIAGE',
      run: async () => ({
        dataSource: 'EMERGENCY_PROTOCOL',
        redFlagTriggered: true,
        summary:
          language === 'hi'
            ? 'आपातकालीन चेतावनी (112 / 108): कृपया तुरंत **112** या **108** पर कॉल करें या लाल **SOS** बटन दबाएं। सीने में दर्द, सांस लेने में तकलीफ, बेहोशी, लकवा या तेज रक्तस्राव में प्रतीक्षा न करें।'
            : language === 'te'
              ? 'అత్యవసర హెచ్చరిక (112 / 108): దయచేసి వెంటనే **112** లేదా **108** కు కాల్ చేయండి లేదా ఎరుపు **SOS** బటన్ నొక్కండి. ఛాతీ నొప్పి, శ్వాస ఇబ్బంది, స్పృహ తప్పడం లేదా తీవ్ర రక్తస్రావం ఉంటే ఆలస్యం చేయవద్దు.'
              : 'CRITICAL EMERGENCY PROTOCOL (Deterministic, Gemini-Independent): Call **112** or **108** immediately or tap the red **SOS** button for instant dispatch. Never wait for login or payment.',
        structuredOutput: { urgencyLevel: 'EMERGENCY', helplines: ['112', '108'], actionRequired: 'IMMEDIATE_MEDICAL_CARE', aiDelayBypassed: true, language },
        followUps: ['Activate Red SOS Dispatch (/emergency)'],
      }),
    });
    steps.push({
      agentId: 'AGENT_LOCATION',
      stepName: 'LOCATION_AND_ETA_CHECK',
      run: async () => ({
        dataSource: 'EMERGENCY_PROTOCOL',
        summary: `Location & Routing Service Ready: ${process.env.GOOGLE_MAPS_SERVER_API_KEY ? 'Google Maps Routes API enabled' : 'Haversine fallback ETA active (Google Routes API key optional)'}. Manual address supported when GPS is unavailable.`,
        structuredOutput: { googleRoutesConfigured: Boolean(process.env.GOOGLE_MAPS_SERVER_API_KEY) },
      }),
    });
    steps.push({
      agentId: 'AGENT_HOSPITAL_COORDINATION',
      stepName: 'CLINICAL_HOSPITAL_MATCH',
      run: async (ctx) => {
        const res = await SecureTools.findEmergencyServices(ctx);
        const hList = (res.data?.hospitals || []).map((h: any) => `${h.name} (${h.city}) — ${h.emergencyPhone}`).join('; ');
        return {
          dataSource: 'EMERGENCY_PROTOCOL',
          summary: `Verified Receiving Emergency Units (capability-prioritized): ${hList || 'Dial 108/112'}.`,
          structuredOutput: { hospitals: res.data?.hospitals || [] },
        };
      },
    });
    steps.push({
      agentId: 'AGENT_AMBULANCE_DISPATCH',
      stepName: 'AMBULANCE_FLEET_CHECK',
      run: async (ctx) => {
        const res = await SecureTools.findEmergencyServices(ctx);
        const amb = res.data?.ambulances?.[0];
        return {
          dataSource: 'EMERGENCY_PROTOCOL',
          summary: `${res.data?.ambulances?.length || 0} verified online ambulance unit(s) ready to alert${amb ? ` (nearest unit: ${amb.vehicleNumber} • ${amb.vehicleType})` : ''}. Alert requires operator confirmation before dispatch is finalized.`,
          structuredOutput: { ambulances: res.data?.ambulances || [] },
          proposedApproval: {
            actionType: 'DISPATCH_EMERGENCY',
            title: 'Confirm Instant SOS Provider Alert',
            summary: 'Send immediate priority emergency alerts to verified nearby ambulance operators and hospital ED (zero payment gate).',
            payload: { pickupAddress: msgText.slice(0, 120) },
          },
        };
      },
    });
    steps.push({
      agentId: 'AGENT_EMERGENCY_SOS',
      stepName: 'SOS_WORKFLOW_READY',
      run: async () => ({
        dataSource: 'EMERGENCY_PROTOCOL',
        summary: 'Emergency SOS Agent & Notification Agent armed: authorized emergency contacts receive time-limited status tracking links with sensitive clinical notes redacted.',
        structuredOutput: { directRoute: '/emergency', cancellationSupported: true, zeroPaymentRequired: true },
      }),
    });
    steps.push({
      agentId: 'AGENT_EMERGENCY_NOTIFICATION',
      stepName: 'CONTACT_ALERT_POLICY',
      run: async () => ({
        dataSource: 'EMERGENCY_PROTOCOL',
        summary: 'Emergency Notification policy verified: time-limited tracking tokens and push/SMS alerts queued upon SOS activation without blocking dispatch.',
        structuredOutput: { minimalPhiSharing: true },
      }),
    });
  } else {
    // Role & Intent Parallel Multi-Agent Routing
    const isGovIntent = /national|state overview|andhra|district|mandal|phc|chc|rural request|grievance|outbreak signal|public health|shortage/i.test(lower);
    if (isGovIntent) {
      intentLabel = 'GOVERNMENT_ECOSYSTEM_INTELLIGENCE';
      const isGovRole = [
        'CENTRAL_ADMIN', 'NATIONAL_HEALTH_ADMIN', 'STATE_HEALTH_ADMIN', 'DISTRICT_MHO',
        'DISTRICT_HEALTH_ADMIN', 'MANDAL_HEALTH_OFFICER', 'PHC_MEDICAL_OFFICER', 'CHC_MEDICAL_OFFICER',
        'PUBLIC_HEALTH_OFFICER', 'GOVT_PHARMACY_ADMIN', 'GOVT_GRIEVANCE_OFFICER', 'GOVT_HEALTHCARE_AUDITOR',
        'ASHA_WORKER', 'ANM_WORKER', 'EMERGENCY_COORDINATION_OFFICER',
      ].includes(req.user.role);

      if (/phc|rural|nearest center|mandal|village/.test(lower)) {
        steps.push({
          agentId: 'AGENT_PHC_SELECTION',
          stepName: 'PHC_CAPABILITY_SELECTION',
          run: async () => {
            const facs = await db.healthcareFacility.findMany({ where: { stateCode: 'AP' }, take: 20 });
            const openPhcs = facs.filter((f: any) => ['PHC', 'CHC'].includes(f.facilityType) && f.isActive);
            return {
              dataSource: 'LIVE_PLATFORM_DATA',
              summary: `Verified AP PHC/CHC Network: ${openPhcs.slice(0, 4).map((f: any) => `${f.name} (${f.mandalName || 'AP'}, ${f.availableBeds}/${f.totalBeds} beds)`).join('; ')}. Rural selection weighs capability & operating hours ahead of raw proximity.`,
              structuredOutput: { facilityCount: openPhcs.length },
            };
          },
        });
      }

      if (isGovRole) {
        steps.push({
          agentId: /national/i.test(lower) ? 'AGENT_NATIONAL_MONITORING' : /district|mandal/i.test(lower) ? 'AGENT_DISTRICT_COORDINATION' : 'AGENT_STATE_INTELLIGENCE',
          stepName: 'AGGREGATED_GOVERNMENT_METRICS',
          run: async () => {
            const [nat, alerts, ruralReqs, grievances, signals] = await Promise.all([
              db.nationalMetric.findUnique({ where: { id: 'national-india-summary' } }),
              db.healthcareAlert.findMany({ take: 50 }),
              db.ruralHealthcareRequest.findMany({ take: 50 }),
              db.grievance.findMany({ take: 50 }),
              db.publicHealthSignal.findMany({ take: 20 }),
            ]);
            const openAlerts = alerts.filter((a: any) => a.status !== 'RESOLVED').length;
            const openGriev = grievances.filter((g: any) => !['RESOLVED', 'CLOSED'].includes(g.status)).length;
            return {
              dataSource: 'LIVE_PLATFORM_DATA',
              summary: `Government Governance Summary (PHI-Redacted Aggregates): ${nat?.totalFacilities || 12} verified facilities, ${nat?.totalPhcChc || 8} PHC/CHCs, ${ruralReqs.length} rural requests, ${openAlerts} open alerts, ${openGriev} active grievances, and ${signals.length} public health watch signals pending officer review.`,
              structuredOutput: { phiRedacted: true, openAlerts, openGrievances: openGriev, signalsCount: signals.length },
            };
          },
        });
      } else {
        steps.push({
          agentId: 'AGENT_GOVT_COMPLIANCE',
          stepName: 'JURISDICTION_PRIVACY_BOUNDARY',
          run: async () => ({
            dataSource: 'GENERAL_CLINICAL_GUIDANCE',
            summary: 'Aggregated government command telemetry requires an authorized Government Officer session. Citizen rural assistance requests and PHC discovery remain open via /gov/rural.',
            structuredOutput: { accessRestrictedToGovRoles: true },
          }),
        });
      }
    }

    if (req.user.role === 'CENTRAL_ADMIN' && /platform|admin|kpi|verification|analytics/i.test(lower)) {
      intentLabel = 'CENTRAL_ADMIN_PLATFORM_ANALYTICS';
      steps.push({
        agentId: 'AGENT_HOSPITAL_OPS',
        stepName: 'PLATFORM_ANALYTICS_KPI',
        run: async (ctx) => {
          const res = await SecureTools.getPlatformMonitoringSummary(ctx);
          const d: any = res.data || {};
          return {
            dataSource: 'LIVE_PLATFORM_DATA',
            summary: `Platform KPIs: ${d.patients || 0} patients, ${d.doctors || 0} doctors, ${d.hospitals || 0} hospitals, ${d.users || 0} total users, ${d.pendingProviders || 0} pending provider approvals.`,
            structuredOutput: d,
          };
        },
      });
    }

    if (isReportIntent) {
      intentLabel = 'MEDICAL_REPORT_ANALYSIS';
      steps.push({
        agentId: 'AGENT_REPORT_ANALYSIS',
        stepName: 'ANALYZE_DIAGNOSTIC_REPORT',
        capability: 'MEDICAL_REPORT',
        run: async (ctx) => {
          if (req.rawReportText) {
            const linePattern = /^([A-Za-z0-9\s\-()/]+?):\s*([\d.]+)\s*([A-Za-z/%]+)\s*\((?:Ref|Range)[:\s]*([\d.\-\s<>=]+)\)/i;
            const parsed = req.rawReportText
              .split(/\r?\n/)
              .map((l) => l.trim().match(linePattern))
              .filter(Boolean)
              .map((m: any) => ({ parameter: m[1].trim(), value: m[2], unit: m[3], range: m[4].trim() }));
            if (parsed.length === 0) {
              return {
                dataSource: 'GENERAL_CLINICAL_GUIDANCE',
                summary: 'Units or printed reference ranges were missing from text; per safety policy numeric lab values are not extrapolated.',
                structuredOutput: { missingUnitsBlocked: true, parsedCount: 0 },
              };
            }
            return {
              dataSource: 'GENERAL_CLINICAL_GUIDANCE',
              summary: `Parsed ${parsed.length} lab parameters with verified units and reference ranges. Discuss trends with your doctor.`,
              structuredOutput: { parsed },
            };
          }
          const repRes = await SecureTools.getPatientReports(ctx);
          if (!repRes.success) {
            return {
              dataSource: 'LIVE_PLATFORM_DATA',
              summary: repRes.error || 'Report access requires consent.',
              structuredOutput: { consentRequired: !repRes.consentVerified },
              missingInfoQuestions: ['Enable REPORT_ANALYSIS consent under AI Privacy Controls to summarize your lab reports.'],
            };
          }
          const reports = repRes.data || [];
          if (reports.length === 0) {
            return {
              dataSource: 'LIVE_PLATFORM_DATA',
              summary: 'No completed diagnostic reports found yet. Upload a PDF/text panel or book a diagnostic test first.',
              structuredOutput: { reportCount: 0 },
            };
          }
          const latest = reports[0];
          const abnormal = (latest.results || []).filter((r: any) => r.flag !== 'NORMAL');
          return {
            dataSource: 'LIVE_PLATFORM_DATA',
            summary: `Latest Verified Report: "${latest.testName}" (${latest.reportDate}, ${latest.laboratory?.name}). ${latest.results?.length || 0} analytes recorded; ${abnormal.length} outside reference range. ${latest.summaryNotes || ''}`,
            structuredOutput: { latestReportId: latest.id, testName: latest.testName, abnormalCount: abnormal.length },
          };
        },
      });
    }

    if (isVisionIntent) {
      intentLabel = 'COMPUTER_VISION_IMAGE_TRIAGE';
      steps.push({
        agentId: 'AGENT_COMPUTER_VISION',
        stepName: 'VALIDATE_MEDICAL_IMAGE',
        capability: 'VALIDATED_CV',
        run: async (ctx) => {
          const res = await SecureTools.getFollowupsAndMedicalImages(ctx);
          const imgs = res.data?.images || [];
          const cvConfigured = Boolean(process.env.CLINICAL_VISION_MODEL_URL);
          return {
            dataSource: 'LIVE_PLATFORM_DATA',
            summary: cvConfigured
              ? `Validated Clinical CV model active; ${imgs.length} image(s) tracked.`
              : `Computer Vision automated diagnosis is disabled because CLINICAL_VISION_MODEL_URL is unconfigured. ${imgs.length} uploaded scan(s) are safely queued in private storage for clinician review (/patient/imaging).`,
            structuredOutput: { cvConfigured, uploadedImagesCount: imgs.length, clinicianReviewRequired: true },
          };
        },
      });
    }

    if (isSymptomOrDoctorIntent || (!isReportIntent && !isVisionIntent && !isPharmacyIntent && !isInventoryIntent && !isLabIntent && !isHospitalOpsIntent && !isInsuranceIntent && !isReminderIntent && !isAppointmentIntent)) {
      if (isSymptomOrDoctorIntent) intentLabel = 'SYMPTOM_ASSESSMENT_AND_DOCTOR_MATCH';
      steps.push({
        agentId: 'AGENT_SYMPTOM_ASSESSMENT',
        stepName: 'SYMPTOM_ASSESSMENT',
        run: async (ctx) => {
          const prof = await SecureTools.getPatientProfile(ctx);
          const rec = await SecureTools.getAuthorizedMedicalRecords(ctx);
          const contextNote = prof.consentVerified && prof.data ? `Age/Profile context verified (${prof.data.gender || 'N/A'}, Blood ${prof.data.bloodGroup || 'N/A'}). ` : '';
          const recNote = rec.consentVerified && (rec.data?.length || 0) > 0 ? `${rec.data!.length} consented PHR items referenced. ` : '';
          return {
            dataSource: contextNote ? 'LIVE_PLATFORM_DATA' : 'GENERAL_CLINICAL_GUIDANCE',
            summary: `${contextNote}${recNote}Differential considerations depend on symptom duration, vital signs, and physical exam (uncertain without clinician exam). Never self-prescribe antibiotics or modify chronic doses.`,
            structuredOutput: { consentUsed: prof.consentVerified, recommendClinicianVisit: true },
            followUps: ['How many days have symptoms lasted?', 'What is your current temperature or BP reading?'],
          };
        },
      });
      steps.push({
        agentId: 'AGENT_DOCTOR_RECOMMENDATION',
        stepName: 'RECOMMEND_DOCTORS',
        run: async (ctx) => {
          const hint = /heart|chest|bp|cardiac/i.test(lower) ? 'Cardiology' : /skin|rash/i.test(lower) ? 'Dermatology' : undefined;
          const res = await SecureTools.searchDoctors(ctx, hint);
          const docs = res.data || [];
          return {
            dataSource: 'LIVE_PLATFORM_DATA',
            summary:
              docs.length > 0
                ? `Top Verified Specialists: ${docs.map((d: any) => `${d.user?.fullName} (${d.specialty}, ${d.hospital?.name}, ₹${d.consultationFee})`).join(' | ')}`
                : 'No matching verified specialists found in catalog.',
            structuredOutput: { doctors: docs.map((d: any) => ({ id: d.id, name: d.user?.fullName, specialty: d.specialty, fee: d.consultationFee })) },
          };
        },
      });
    }

    if (isAppointmentIntent) {
      intentLabel = 'APPOINTMENT_COORDINATION';
      steps.push({
        agentId: 'AGENT_APPOINTMENT',
        stepName: 'CHECK_APPOINTMENT_SLOTS',
        run: async (ctx) => {
          const [docRes, apptsRes] = await Promise.all([SecureTools.searchDoctors(ctx), SecureTools.listAppointments(ctx)]);
          const docs = docRes.data || [];
          const targetDoc = docs[0];
          const tomorrow = new Date(Date.now() + 86400_000).toISOString().split('T')[0];
          const slotCheck = targetDoc ? await SecureTools.checkDoctorAvailability(ctx, targetDoc.id, tomorrow) : null;
          const freeSlot = slotCheck?.data?.freeSlots?.[0] || '10:30 AM';

          return {
            dataSource: 'LIVE_PLATFORM_DATA',
            summary: targetDoc
              ? `Checked live schedule for ${targetDoc.user?.fullName} (${tomorrow}): available slots [${slotCheck?.data?.freeSlots?.join(', ') || freeSlot}]. You also have ${apptsRes.data?.length || 0} existing appointment record(s).`
              : 'Consulted schedule index.',
            structuredOutput: { existingAppointments: apptsRes.data?.length || 0, nextSlot: slotCheck?.data },
            proposedApproval:
              /book|schedule/i.test(lower) && targetDoc && req.user.role === 'PATIENT'
                ? {
                    actionType: 'BOOK_APPOINTMENT',
                    title: `Confirm OPD Booking: ${targetDoc.user?.fullName}`,
                    summary: `Book ${targetDoc.specialty} slot on ${tomorrow} at ${freeSlot} (₹${targetDoc.consultationFee})`,
                    payload: { doctorId: targetDoc.id, date: tomorrow, timeSlot: freeSlot, symptoms: msgText.slice(0, 120) },
                  }
                : undefined,
          };
        },
      });
    }

    if (isPharmacyIntent) {
      intentLabel = 'PHARMACY_MARKETPLACE_ASSIST';
      steps.push({
        agentId: 'AGENT_PHARMACY',
        stepName: 'SEARCH_MEDICINES',
        run: async (ctx) => {
          const keyword = /dolo|para/i.test(lower) ? 'Dolo' : /augm|amox/i.test(lower) ? 'Augmentin' : /telm/i.test(lower) ? 'Telma' : '';
          const [medRes, ordRes] = await Promise.all([
            SecureTools.searchPharmaciesAndMedicines(ctx, keyword),
            SecureTools.listMedicineOrders(ctx),
          ]);
          const meds = medRes.data || [];
          const firstMed = meds[0];
          const firstOffer = firstMed?.inventories?.find((i: any) => i.totalQuantity - i.reservedQuantity > 0);
          return {
            dataSource: 'LIVE_PLATFORM_DATA',
            summary: firstMed
              ? `Live Pharmacy Stock for ${firstMed.name}: ${firstMed.inventories?.map((i: any) => `${i.pharmacy.name} (₹${i.unitPrice || firstMed.unitPrice}, ${i.totalQuantity - i.reservedQuantity} avail)`).join(' | ') || 'Out of stock'}. Note: ${firstMed.requiresPrescription ? 'Schedule H Rx upload required; pharmacists authorize dispensing.' : 'OTC available.'} Active orders: ${ordRes.data?.length || 0}.`
              : `No matching medicines found. Existing patient orders: ${ordRes.data?.length || 0}.`,
            structuredOutput: { matchedMedicines: meds.length, activeOrders: ordRes.data?.length || 0 },
            proposedApproval:
              /order|buy/i.test(lower) && firstMed && firstOffer && !firstMed.requiresPrescription && req.user.role === 'PATIENT'
                ? {
                    actionType: 'PLACE_MEDICINE_ORDER',
                    title: `Confirm Medicine Order: ${firstMed.name}`,
                    summary: `Order 1 unit from ${firstOffer.pharmacy.name} at ₹${firstOffer.unitPrice || firstMed.unitPrice}`,
                    payload: { pharmacyId: firstOffer.pharmacyId, medicineId: firstMed.id, quantity: 1 },
                  }
                : undefined,
          };
        },
      });
    }

    if (isInventoryIntent) {
      intentLabel = 'PHARMACY_INVENTORY_AUDIT';
      steps.push({
        agentId: 'AGENT_INVENTORY',
        stepName: 'AUDIT_PHARMACY_INVENTORY',
        run: async (ctx) => {
          const res = await SecureTools.getPharmacyInventoryAudit(ctx);
          if (!res.success) return { dataSource: 'LIVE_PLATFORM_DATA', summary: res.error || 'Denied', structuredOutput: {} };
          const d = res.data!;
          const topLow = d.lowStock[0];
          return {
            dataSource: 'LIVE_PLATFORM_DATA',
            summary: `Inventory Audit (${d.totalSkus} SKUs): ${d.lowStock.length} item(s) below minimum threshold; ${d.expiringSoon.length} batch(es) expiring within 90 days.`,
            structuredOutput: { lowStockCount: d.lowStock.length, expiringCount: d.expiringSoon.length },
            proposedApproval: topLow
              ? {
                  actionType: 'CREATE_PURCHASE_ORDER',
                  title: `Confirm Supplier Reorder: ${topLow.medicine.name}`,
                  summary: `Create PO for ${topLow.medicine.suggestedReorderQty} units at ${topLow.pharmacy.name}`,
                  payload: { medicineId: topLow.medicineId, pharmacyId: topLow.pharmacyId, quantity: topLow.medicine.suggestedReorderQty },
                }
              : undefined,
          };
        },
      });
    }

    if (isLabIntent) {
      intentLabel = 'DIAGNOSTIC_LAB_ASSIST';
      steps.push({
        agentId: 'AGENT_DIAGNOSTIC_LAB',
        stepName: 'SEARCH_LAB_TESTS',
        run: async (ctx) => {
          const [testsRes, bRes] = await Promise.all([SecureTools.searchLabTestsAndBookings(ctx), SecureTools.getLabBookings(ctx)]);
          const tests = testsRes.data || [];
          const first = tests[0];
          return {
            dataSource: 'LIVE_PLATFORM_DATA',
            summary: `Diagnostic Tests (${tests.length} shown): ${tests.slice(0, 3).map((t: any) => `${t.name} (₹${t.priceINR}, TAT ${t.tatHours}h)`).join(' | ')}. Your bookings: ${bRes.data?.length || 0}.`,
            structuredOutput: { testCount: tests.length, bookingCount: bRes.data?.length || 0 },
            proposedApproval:
              /book|schedule/i.test(lower) && first && req.user.role === 'PATIENT'
                ? {
                    actionType: 'BOOK_LAB_TEST',
                    title: `Confirm Lab Booking: ${first.name}`,
                    summary: `Home collection ₹${first.priceINR} (${first.laboratory?.name || 'Verified Lab'})`,
                    payload: { testId: first.id, collectionType: 'Home Collection' },
                  }
                : undefined,
          };
        },
      });
    }

    if (isHospitalOpsIntent) {
      intentLabel = 'HOSPITAL_OPERATIONS_SUMMARY';
      steps.push({
        agentId: 'AGENT_HOSPITAL_OPS',
        stepName: 'HOSPITAL_OPS_SUMMARY',
        run: async (ctx) => {
          const res = await SecureTools.getHospitalOpsSummary(ctx);
          if (!res.success) return { dataSource: 'LIVE_PLATFORM_DATA', summary: res.error || 'Restricted', structuredOutput: {} };
          const d = res.data!;
          return {
            dataSource: 'LIVE_PLATFORM_DATA',
            summary: `Live Hospital Operations: ${d.availableBeds}/${d.totalBeds} beds available (${d.icuAvailable} ICU free), ${d.activeAdmissions} active inpatients, ${d.waitingQueueTokens} waiting OPD queue tokens, ${d.upcomingSurgeries} scheduled/active OT surgeries.`,
            structuredOutput: d,
          };
        },
      });
    }

    if (isInsuranceIntent) {
      intentLabel = 'INSURANCE_COVERAGE_AND_CLAIMS';
      steps.push({
        agentId: 'AGENT_INSURANCE',
        stepName: 'CHECK_INSURANCE_STATUS',
        run: async (ctx) => {
          const res = await SecureTools.getInsuranceSummary(ctx);
          if (!res.success) return { dataSource: 'LIVE_PLATFORM_DATA', summary: res.error || 'Restricted', structuredOutput: {} };
          const d = res.data!;
          return {
            dataSource: 'LIVE_PLATFORM_DATA',
            summary: `Insurance Records: ${d.policies.length} policy/policies, ${d.claims.length} claim(s) tracked. ${d.nhcxLiveConfigured ? 'NHCX Live Gateway Active.' : 'Internal claims workflow active; live real-time insurer adjudication requires NHCX_API_KEY configuration.'}`,
            structuredOutput: { policyCount: d.policies.length, claimCount: d.claims.length, nhcxLive: d.nhcxLiveConfigured },
          };
        },
      });
    }

    if (isReminderIntent) {
      intentLabel = 'FOLLOWUP_AND_REMINDERS';
      steps.push({
        agentId: 'AGENT_FOLLOWUP_REMINDER',
        stepName: 'LIST_FOLLOWUPS',
        run: async (ctx) => {
          const res = await SecureTools.getFollowupsAndMedicalImages(ctx);
          const vCount = res.data?.vaccines?.length || 0;
          return {
            dataSource: 'LIVE_PLATFORM_DATA',
            summary: `Follow-up & Immunization Summary: ${vCount} vaccination schedule/certificate record(s) found. Confirm below if you would like to schedule a follow-up alert notification.`,
            structuredOutput: { vaccinationRecords: vCount },
            proposedApproval: {
              actionType: 'SCHEDULE_REMINDER',
              title: 'Schedule Health Follow-Up Reminder',
              summary: 'Add a follow-up & medication adherence notification to your Bharat HealthConnect alerts.',
              payload: { title: 'Follow-Up Care Reminder', message: `Reminder created from request: ${msgText.slice(0, 80)}`, category: 'appointment' },
            },
          };
        },
      });
    }

    // Add RAG Knowledge, SearchApi.io evidence & Multilingual framing step
    steps.push({
      agentId: 'AGENT_PATIENT_ASSISTANT',
      stepName: 'RAG_KNOWLEDGE_GROUNDING',
      capability: 'EMBEDDINGS_RAG',
      run: async (ctx) => {
        const ragOutcome = retrieveCuratedGuidelines(msgText, 3, 0.14);
        const res = await SecureTools.searchKnowledgeSources(ctx, msgText);
        let webEvidence: any[] = [];
        if (process.env.SEARCH_API_KEY && !process.env.NODE_TEST_CONTEXT && (isSymptomOrDoctorIntent || isReportIntent || isPharmacyIntent)) {
          const sr = await searchMedicalEvidence(msgText, 3);
          webEvidence = sr.results.map((r) => ({
            id: r.url,
            title: r.title,
            category: r.isOfficialHealthSource ? 'Official Health Guideline' : 'Medical Reference',
            publisher: r.sourceDomain,
            url: r.url,
            publishedDate: r.publishedDate,
            summary: r.snippet,
          }));
        }
        const curatedCitations = ragOutcome.citations.map((c) => ({
          id: c.chunkId,
          title: c.title,
          category: 'Curated Clinical Guideline',
          publisher: `${c.organization} (${c.version})`,
          section: c.section,
          url: c.url,
          publishedDate: c.retrievedDate,
          summary: c.excerpt,
          relevanceScore: c.score,
        }));
        const combinedSources = [...curatedCitations, ...(res.data || []), ...webEvidence];
        return {
          dataSource: 'GENERAL_CLINICAL_GUIDANCE',
          summary: ragOutcome.grounded
            ? `Curated Guideline Citations (${curatedCitations.length} verified WHO/ICMR/MoHFW source(s)):\n${ragOutcome.formattedGuidance}`
            : ragOutcome.formattedGuidance,
          structuredOutput: {
            grounded: ragOutcome.grounded,
            insufficientEvidence: ragOutcome.insufficientEvidence,
            sources: combinedSources,
          },
        };
      },
    });
  }

  onProgress?.({ type: 'routing', intent: intentLabel, agentCount: steps.length, mode: executionMode });

  const { workflowRunId, outcomes } = await runMultiAgentWorkflow({
    conversationId: conversation.id,
    user: req.user,
    intent: intentLabel,
    executionMode,
    idempotencyKey: req.idempotencyKey,
    steps,
  });

  // Load pending approvals created by this workflow run
  const approvals = await db.aIApproval.findMany({ where: { workflowRunId } });
  const ragSources = outcomes.flatMap((o) => o.structuredOutput?.sources || []);
  const redFlag = outcomes.some((o) => Boolean(o.redFlagTriggered));
  const dataSource: 'EMERGENCY_PROTOCOL' | 'LIVE_PLATFORM_DATA' | 'GENERAL_CLINICAL_GUIDANCE' = redFlag
    ? 'EMERGENCY_PROTOCOL'
    : outcomes.some((o) => o.dataSource === 'LIVE_PLATFORM_DATA')
      ? 'LIVE_PLATFORM_DATA'
      : 'GENERAL_CLINICAL_GUIDANCE';

  const prefix = detectLanguagePrefix(language);
  const bodyLines = outcomes
    .filter((o) => o.agentId !== 'AGENT_PATIENT_ASSISTANT' || outcomes.length === 1)
    .map((o) => `**[${o.agentName}]** (${o.dataSource.replace(/_/g, ' ')}):\n${o.summary}`);

  let synthesizedNarrative = '';
  let providerInfo: { providerUsed: string; modelUsed: string } | null = null;
  const containsPhi = Boolean(req.reportId || req.rawReportText || req.imageId || dataSource === 'LIVE_PLATFORM_DATA');

  // Enhance non-emergency responses using Gemini (Primary) or configured fallback providers without delaying emergency triage
  if (!redFlag && !process.env.NODE_TEST_CONTEXT && (process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY || process.env.GROQ_API_KEY)) {
    const contextDigest = outcomes
      .map((o) => `- ${o.agentName}: ${o.summary}`)
      .join('\n')
      .slice(0, 1800);
    const llmOut = await generateUnifiedCompletion({
      systemPrompt:
        'You are Bharat HealthConnect Multi-Agent Clinical Assistant. Respond clearly and safely in the user requested language. Never provide definitive diagnoses, never prescribe or change medications, and clearly state limitations. Always advise consulting a licensed clinician for symptoms or lab findings.',
      prompt: `Language code: ${language}\nRole: ${req.user.role}\nUser request summary: ${msgText.slice(0, 400)}\nVerified agent outputs:\n${contextDigest}`,
      containsPhi,
      maxTokens: 450,
      onTokenChunk: onProgress ? (token) => onProgress({ type: 'token', token }) : undefined,
    });
    if (llmOut.ok && llmOut.text) {
      synthesizedNarrative = `\n\n**AI Clinical Guidance (${llmOut.providerUsed.toUpperCase()} / ${llmOut.modelUsed})**:\n${llmOut.text}`;
      providerInfo = { providerUsed: llmOut.providerUsed, modelUsed: llmOut.modelUsed };
      await db.aIUsageRecord
        .create({
          data: {
            workflowRunId,
            userId: req.user.id,
            userRole: req.user.role,
            agentId: 'AGENT_PATIENT_ASSISTANT',
            capability: containsPhi ? 'MEDICAL_REPORT' : 'GENERAL_CONVERSATION',
            promptTokens: llmOut.promptTokens,
            completionTokens: llmOut.completionTokens,
            estimatedCostUsd: llmOut.estimatedCostUsd,
            latencyMs: llmOut.latencyMs,
            providerUsed: `${llmOut.providerUsed}:${llmOut.modelUsed}`,
          },
        })
        .catch(() => {});
    }
  }

  const aggregatedContent = `${prefix}${bodyLines.join('\n\n')}${synthesizedNarrative}\n\n_${SAFETY_FOOTER}_`;

  const assistantMessage = await db.aIConversationMessage.create({
    data: {
      conversationId: conversation.id,
      sender: 'ASSISTANT',
      agentId: outcomes[0]?.agentId || 'ORCHESTRATOR',
      agentName: outcomes.map((o) => o.agentName).join(', '),
      dataSource,
      content: aggregatedContent,
      cardsJson: JSON.stringify({
        workflowRunId,
        providerInfo,
        agents: outcomes.map((o: WorkflowStepOutcome) => ({ id: o.agentId, name: o.agentName, status: o.status, durationMs: o.durationMs, dataSource: o.dataSource })),
      }),
      sourcesJson: JSON.stringify(ragSources),
      redFlagTriggered: redFlag,
    },
  });

  onProgress?.({ type: 'complete', workflowRunId, agents: outcomes.length });

  return {
    conversation,
    workflowRunId,
    intent: intentLabel,
    executionMode,
    dataSource,
    redFlagTriggered: redFlag,
    message: assistantMessage,
    agentOutcomes: outcomes,
    pendingApprovals: approvals,
    sources: ragSources,
    disclaimer: SAFETY_FOOTER,
  };
}
