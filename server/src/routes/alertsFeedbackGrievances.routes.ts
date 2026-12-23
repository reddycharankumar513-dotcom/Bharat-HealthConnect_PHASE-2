import { Router, Response } from 'express';
import { db, getGlobalDbMetrics, sendRouteError } from '../db.js';
import { authenticateToken, AuthenticatedRequest, hasJurisdictionAccess, requireRole } from '../middleware/auth.js';
import {
  computeFreshness,
  createOrDeduplicateAlert,
  getGovernmentIntegrationsSnapshot,
  recordGovAudit,
  subscribeGovernmentSse,
} from '../services/governmentEventService.js';
import { getFeedbackTemplateForModule, recordAndAnalyzeFeedback } from '../services/feedbackNlpService.js';
import { isFirebaseAdminConfigured } from '../services/firebaseAdmin.js';

export const alertsRouter = Router();
export const feedbackRouter = Router();
export const grievancesRouter = Router();
export const monitoringRouter = Router();

const GOV_ALERT_ROLES = [
  'NATIONAL_HEALTH_ADMIN',
  'STATE_HEALTH_ADMIN',
  'DISTRICT_MHO',
  'DISTRICT_HEALTH_ADMIN',
  'MANDAL_HEALTH_OFFICER',
  'PHC_MEDICAL_OFFICER',
  'CHC_MEDICAL_OFFICER',
  'PUBLIC_HEALTH_OFFICER',
  'GOVT_PHARMACY_ADMIN',
  'GOVT_GRIEVANCE_OFFICER',
  'GOVT_HEALTHCARE_AUDITOR',
  'EMERGENCY_COORDINATION_OFFICER',
  'HOSPITAL_ADMIN',
  'DOCTOR',
  'PHARMACY_ADMIN',
  'LAB_ADMIN',
  'CENTRAL_ADMIN',
];

// ============================================================================
// 1. REAL-TIME HEALTHCARE ALERTS (/api/v1/alerts)
// ============================================================================
alertsRouter.get('/', authenticateToken, requireRole(GOV_ALERT_ROLES), async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const where: any = {};
    if (req.query.severity) where.severity = String(req.query.severity).toUpperCase();
    if (req.query.category) where.category = String(req.query.category).toUpperCase();
    if (req.query.status) where.status = String(req.query.status).toUpperCase();

    let rows = await db.healthcareAlert.findMany({ where, orderBy: { createdAt: 'desc' }, take: 200 });
    if (!['CENTRAL_ADMIN', 'NATIONAL_HEALTH_ADMIN', 'GOVT_HEALTHCARE_AUDITOR'].includes(req.user!.role)) {
      rows = rows.filter((a: any) =>
        hasJurisdictionAccess(req.user!, {
          state: a.stateCode,
          district: a.districtId,
          mandal: a.mandalId,
          facilityId: a.facilityId,
        })
      );
    }

    res.json({
      success: true,
      total: rows.length,
      openCritical: rows.filter((a: any) => a.severity === 'CRITICAL' && a.status !== 'RESOLVED').length,
      alerts: rows,
    });
  } catch (err) {
    sendRouteError(res, err, 'Failed to fetch healthcare alerts.');
  }
});

alertsRouter.get('/:alertId', authenticateToken, requireRole(GOV_ALERT_ROLES), async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const alert = await db.healthcareAlert.findUnique({ where: { id: req.params.alertId } });
    if (!alert) {
      res.status(404).json({ success: false, message: 'Alert not found.' });
      return;
    }
    const [deliveries, acknowledgements] = await Promise.all([
      db.alertDelivery.findMany({ where: { alertId: alert.id }, take: 20 }),
      db.alertAcknowledgement.findMany({ where: { alertId: alert.id }, take: 20 }),
    ]);
    res.json({ success: true, alert, deliveries, acknowledgements });
  } catch (err) {
    sendRouteError(res, err, 'Failed to retrieve alert details.');
  }
});

alertsRouter.post('/', authenticateToken, requireRole(GOV_ALERT_ROLES), async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const b = req.body || {};
    if (!b.category || !b.title || !b.message) {
      res.status(400).json({ success: false, message: 'category, title, and message are required.' });
      return;
    }
    const out = await createOrDeduplicateAlert({
      category: String(b.category),
      sourceModule: String(b.sourceModule || 'GOVERNANCE'),
      severity: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO'].includes(String(b.severity).toUpperCase())
        ? (String(b.severity).toUpperCase() as any)
        : 'MEDIUM',
      title: String(b.title),
      message: String(b.message),
      facilityId: b.facilityId || null,
      facilityName: b.facilityName || null,
      stateCode: b.stateCode || 'AP',
      districtId: b.districtId || 'dist-ap-guntur',
      mandalId: b.mandalId || null,
      dedupKey: b.dedupKey || undefined,
    });
    res.status(out.deduplicated ? 200 : 201).json({ success: true, ...out });
  } catch (err) {
    sendRouteError(res, err, 'Failed to create alert.');
  }
});

alertsRouter.post('/:alertId/acknowledge', authenticateToken, requireRole(GOV_ALERT_ROLES), async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const nowIso = new Date().toISOString();
    const updated = await db.healthcareAlert.update({
      where: { id: req.params.alertId },
      data: {
        status: 'ACKNOWLEDGED',
        acknowledgedAt: nowIso,
        acknowledgedByUserId: req.user!.id,
      },
    });
    await db.alertAcknowledgement.create({
      data: {
        alertId: updated.id,
        userId: req.user!.id,
        userName: req.user!.fullName,
        notes: String(req.body?.notes || 'Acknowledged via governance console'),
        acknowledgedAt: nowIso,
        isSyntheticDemo: true,
      },
    });
    res.json({ success: true, alert: updated });
  } catch (err) {
    sendRouteError(res, err, 'Failed to acknowledge alert.');
  }
});

alertsRouter.post('/:alertId/assign', authenticateToken, requireRole(GOV_ALERT_ROLES), async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const assigneeId = String(req.body?.assignedUserId || req.user!.id);
    const updated = await db.healthcareAlert.update({
      where: { id: req.params.alertId },
      data: {
        status: 'IN_PROGRESS',
        assignedToUserId: assigneeId,
        assignedToName: String(req.body?.assignedUserName || req.user!.fullName),
      },
    });
    res.json({ success: true, alert: updated });
  } catch (err) {
    sendRouteError(res, err, 'Failed to assign alert.');
  }
});

alertsRouter.post('/:alertId/resolve', authenticateToken, requireRole(GOV_ALERT_ROLES), async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const nowIso = new Date().toISOString();
    const updated = await db.healthcareAlert.update({
      where: { id: req.params.alertId },
      data: {
        status: 'RESOLVED',
        resolvedAt: nowIso,
        resolvedByUserId: req.user!.id,
        resolutionNotes: String(req.body?.resolutionNotes || 'Resolved cleanly with verified corrective action.'),
      },
    });
    await recordGovAudit({
      userId: req.user!.id,
      userRole: req.user!.role,
      action: 'ALERT_RESOLVED',
      resource: 'HealthcareAlert',
      resourceId: updated.id,
      stateCode: updated.stateCode,
      districtId: updated.districtId,
    });
    res.json({ success: true, alert: updated });
  } catch (err) {
    sendRouteError(res, err, 'Failed to resolve alert.');
  }
});

// ============================================================================
// 2. MODULE-WISE MULTILINGUAL FEEDBACK + NLP INTELLIGENCE (/api/v1/feedback)
// ============================================================================
feedbackRouter.get('/templates/:moduleId', (_req, res: Response) => {
  const tpl = getFeedbackTemplateForModule(String(_req.params.moduleId || 'HOSPITAL'));
  res.json({ success: true, template: tpl });
});

feedbackRouter.post('/', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const b = req.body || {};
    if (!b.moduleId || b.rating == null || !b.comment) {
      res.status(400).json({ success: false, message: 'moduleId, rating (1-5), and comment are required.' });
      return;
    }

    const out = await recordAndAnalyzeFeedback({
      moduleId: String(b.moduleId),
      interactionRef: b.interactionRef || null,
      facilityId: b.facilityId || null,
      stateCode: b.stateCode || 'AP',
      districtId: b.districtId || 'dist-ap-guntur',
      rating: Number(b.rating),
      answersJson: typeof b.answers === 'object' ? JSON.stringify(b.answers) : b.answersJson,
      comment: String(b.comment),
      language: String(b.language || 'en'),
      isAnonymous: Boolean(b.isAnonymous),
      submittedByUserId: req.user!.id,
      submittedByRole: req.user!.role,
    });

    res.status(201).json({ success: true, ...out });
  } catch (err) {
    sendRouteError(res, err, 'Failed to record module feedback.');
  }
});

function summarizeFeedbackList(list: any[], analyses: any[]) {
  const total = list.length;
  const avgRating = total ? Math.round((list.reduce((s, x) => s + Number(x.rating || 0), 0) / total) * 10) / 10 : null;
  const positive = analyses.filter((a) => a.sentiment === 'POSITIVE').length;
  const negative = analyses.filter((a) => a.sentiment === 'NEGATIVE' || a.sentiment === 'URGENT').length;
  const sufficientSample = total >= 3;

  return {
    sampleSize: total,
    rankingSuppressedDueToLowSample: !sufficientSample,
    avgRating,
    satisfactionPct: sufficientSample ? Math.round((list.filter((x) => Number(x.rating) >= 4).length / total) * 100) : null,
    positiveCount: positive,
    negativeCount: negative,
    insufficientSampleNotice: sufficientSample
      ? null
      : 'Sample size below threshold (<3 responses); facility comparison rankings are suppressed cleanly.',
  };
}

feedbackRouter.get('/analytics', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const stateCode = req.query.stateCode ? String(req.query.stateCode).toUpperCase() : undefined;
    const where: any = stateCode ? { stateCode } : {};
    const [feedbacks, analyses] = await Promise.all([
      db.serviceFeedback.findMany({ where, orderBy: { createdAt: 'desc' }, take: 250 }),
      db.feedbackAnalysis.findMany({ orderBy: { createdAt: 'desc' }, take: 250 }),
    ]);

    const analysisByFb = new Map<string, any>();
    for (const a of analyses) analysisByFb.set(a.feedbackId, a);

    const joined = feedbacks.map((f: any) => ({
      id: f.id,
      feedbackNumber: f.feedbackNumber,
      moduleId: f.moduleId,
      facilityId: f.facilityId,
      rating: f.rating,
      comment: f.comment,
      language: f.language,
      createdAt: f.createdAt,
      analysis: analysisByFb.get(f.id) || null,
    }));

    const summary = summarizeFeedbackList(feedbacks, analyses);
    res.json({
      success: true,
      summary,
      aiGovernanceNotice: 'AI sentiment & complaint categories are decision-support aids requiring human review before corrective administrative action.',
      feedbacks: joined,
    });
  } catch (err) {
    sendRouteError(res, err, 'Failed to fetch feedback analytics.');
  }
});

feedbackRouter.get('/modules/:moduleId', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const moduleId = String(req.params.moduleId).toUpperCase();
    const [feedbacks, analyses] = await Promise.all([
      db.serviceFeedback.findMany({ where: { moduleId }, orderBy: { createdAt: 'desc' }, take: 100 }),
      db.feedbackAnalysis.findMany({ where: { moduleId }, orderBy: { createdAt: 'desc' }, take: 100 }),
    ]);
    res.json({
      success: true,
      moduleId,
      summary: summarizeFeedbackList(feedbacks, analyses),
      feedbacks: feedbacks.map((f: any) => ({
        ...f,
        submittedByUserId: undefined,
        analysis: analyses.find((a: any) => a.feedbackId === f.id) || null,
      })),
    });
  } catch (err) {
    sendRouteError(res, err, 'Failed to retrieve module feedback.');
  }
});

feedbackRouter.patch(
  '/analysis/:analysisId/review',
  authenticateToken,
  requireRole(GOV_ALERT_ROLES),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const b = req.body || {};
      const updated = await db.feedbackAnalysis.update({
        where: { id: req.params.analysisId },
        data: {
          ...(b.sentiment ? { sentiment: String(b.sentiment).toUpperCase() } : {}),
          ...(b.category ? { category: String(b.category).toUpperCase() } : {}),
          humanReviewed: true,
          reviewedByUserId: req.user!.id,
          reviewedByName: req.user!.fullName,
          reviewedAt: new Date().toISOString(),
        },
      });
      res.json({ success: true, analysis: updated });
    } catch (err) {
      sendRouteError(res, err, 'Failed to save human feedback review override.');
    }
  }
);

// ============================================================================
// 3. GOVERNMENT GRIEVANCE ESCALATION WORKFLOW (/api/v1/grievances)
// ============================================================================
const TIER_ORDER = ['DEPARTMENT', 'FACILITY', 'DISTRICT', 'STATE', 'NATIONAL'];

grievancesRouter.get('/', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const where: any = {};
    if (req.query.stateCode) where.stateCode = String(req.query.stateCode).toUpperCase();
    if (req.query.status) where.status = String(req.query.status).toUpperCase();

    let rows = await db.grievance.findMany({ where, orderBy: { createdAt: 'desc' }, take: 200 });
    if (req.user!.role === 'PATIENT') {
      rows = rows.filter((g: any) => g.submittedByUserId === req.user!.id);
    }
    const resolved = rows.filter((g: any) => ['RESOLVED', 'CLOSED'].includes(g.status));
    res.json({
      success: true,
      summary: {
        total: rows.length,
        pending: rows.filter((g: any) => !['RESOLVED', 'CLOSED'].includes(g.status)).length,
        escalated: rows.filter((g: any) => g.status === 'ESCALATED' || g.currentTier !== 'DEPARTMENT').length,
        resolvedCount: resolved.length,
        resolutionRatePct: rows.length ? Math.round((resolved.length / rows.length) * 100) : 0,
      },
      grievances: rows,
    });
  } catch (err) {
    sendRouteError(res, err, 'Failed to list government grievances.');
  }
});

grievancesRouter.post('/', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const b = req.body || {};
    if (!b.category || !b.subject || !b.description) {
      res.status(400).json({ success: false, message: 'category, subject, and description are required.' });
      return;
    }
    const now = new Date();
    const num = `BHC-GRV-${now.toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const grievance = await db.grievance.create({
      data: {
        grievanceNumber: num,
        category: String(b.category).toUpperCase(),
        subject: String(b.subject).slice(0, 200),
        description: String(b.description).slice(0, 1000),
        facilityId: b.facilityId || null,
        facilityName: b.facilityName || 'Healthcare Network Facility',
        stateCode: String(b.stateCode || 'AP').toUpperCase(),
        districtId: String(b.districtId || 'dist-ap-guntur'),
        mandalId: b.mandalId || null,
        currentTier: 'DEPARTMENT',
        status: 'SUBMITTED',
        slaDeadline: new Date(now.getTime() + 48 * 60 * 60 * 1000).toISOString(),
        submittedByUserId: req.user!.id,
        isSyntheticDemo: true,
      },
    });

    await createOrDeduplicateAlert({
      category: 'UNRESOLVED_GRIEVANCE',
      sourceModule: 'GRIEVANCE',
      severity: 'MEDIUM',
      title: `New Grievance Submitted (${num})`,
      message: `${grievance.category}: ${grievance.subject}`,
      facilityId: grievance.facilityId,
      stateCode: grievance.stateCode,
      districtId: grievance.districtId,
      dedupKey: `grv:${grievance.id}`,
    });

    res.status(201).json({ success: true, grievance });
  } catch (err) {
    sendRouteError(res, err, 'Failed to submit grievance.');
  }
});

grievancesRouter.get('/:grievanceId', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const grievance = await db.grievance.findUnique({ where: { id: req.params.grievanceId } });
    if (!grievance) {
      res.status(404).json({ success: false, message: 'Grievance not found.' });
      return;
    }
    const [escalations, actions] = await Promise.all([
      db.grievanceEscalation.findMany({ where: { grievanceId: grievance.id }, take: 20 }),
      db.correctiveAction.findMany({ where: { grievanceId: grievance.id }, take: 20 }),
    ]);
    res.json({ success: true, grievance, escalations, correctiveActions: actions });
  } catch (err) {
    sendRouteError(res, err, 'Failed to load grievance detail.');
  }
});

grievancesRouter.post('/:grievanceId/assign', authenticateToken, requireRole(GOV_ALERT_ROLES), async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const existing = await db.grievance.findUnique({ where: { id: req.params.grievanceId } });
    if (!existing) {
      res.status(404).json({ success: false, message: 'Grievance not found.' });
      return;
    }
    const updated = await db.grievance.update({
      where: { id: existing.id },
      data: {
        status: 'ASSIGNED',
        assignedOfficerUserId: req.body?.officerUserId || req.user!.id,
        assignedOfficerName: String(req.body?.officerName || req.user!.fullName),
      },
    });
    res.json({ success: true, grievance: updated });
  } catch (err) {
    sendRouteError(res, err, 'Failed to assign grievance officer.');
  }
});

grievancesRouter.post('/:grievanceId/escalate', authenticateToken, requireRole(GOV_ALERT_ROLES), async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const existing = await db.grievance.findUnique({ where: { id: req.params.grievanceId } });
    if (!existing) {
      res.status(404).json({ success: false, message: 'Grievance not found.' });
      return;
    }
    const idx = TIER_ORDER.indexOf(String(existing.currentTier || 'DEPARTMENT'));
    const nextTier = TIER_ORDER[Math.min(TIER_ORDER.length - 1, idx + 1)];
    const nowIso = new Date().toISOString();

    await db.grievanceEscalation.create({
      data: {
        grievanceId: existing.id,
        fromTier: existing.currentTier,
        toTier: nextTier,
        reason: String(req.body?.reason || 'Escalated for higher administrative authority review'),
        escalatedByUserId: req.user!.id,
        escalatedAt: nowIso,
        isSyntheticDemo: true,
      },
    });

    const updated = await db.grievance.update({
      where: { id: existing.id },
      data: {
        currentTier: nextTier,
        status: 'ESCALATED',
      },
    });
    res.json({ success: true, grievance: updated, escalatedToTier: nextTier });
  } catch (err) {
    sendRouteError(res, err, 'Failed to escalate grievance.');
  }
});

grievancesRouter.post('/:grievanceId/resolve', authenticateToken, requireRole(GOV_ALERT_ROLES), async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const existing = await db.grievance.findUnique({ where: { id: req.params.grievanceId } });
    if (!existing) {
      res.status(404).json({ success: false, message: 'Grievance not found.' });
      return;
    }
    const nowIso = new Date().toISOString();
    const notes = String(req.body?.resolutionNotes || 'Corrective action verified & grievance resolved.');

    await db.correctiveAction.create({
      data: {
        grievanceId: existing.id,
        actionTaken: notes,
        recordedByUserId: req.user!.id,
        recordedByName: req.user!.fullName,
        status: 'COMPLETED',
        isSyntheticDemo: true,
      },
    });

    const updated = await db.grievance.update({
      where: { id: existing.id },
      data: {
        status: 'RESOLVED',
        resolutionNotes: notes,
        resolvedAt: nowIso,
      },
    });

    if (existing.submittedByUserId) {
      await db.notification
        .create({
          data: {
            userId: existing.submittedByUserId,
            title: `Grievance ${existing.grievanceNumber} Resolved`,
            message: notes.slice(0, 160),
            category: 'grievance',
            actionUrl: '/gov/grievances',
            read: false,
          },
        })
        .catch(() => {});
    }

    res.json({ success: true, grievance: updated });
  } catch (err) {
    sendRouteError(res, err, 'Failed to resolve grievance.');
  }
});

grievancesRouter.post('/:grievanceId/reopen', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const existing = await db.grievance.findUnique({ where: { id: req.params.grievanceId } });
    if (!existing) {
      res.status(404).json({ success: false, message: 'Grievance not found.' });
      return;
    }
    const updated = await db.grievance.update({
      where: { id: existing.id },
      data: {
        status: 'REOPENED',
        reopenReason: String(req.body?.reason || 'Citizen appealed resolution quality'),
      },
    });
    res.json({ success: true, grievance: updated });
  } catch (err) {
    sendRouteError(res, err, 'Failed to reopen grievance.');
  }
});

// ============================================================================
// 4. REAL-TIME EVENT STREAM & PLATFORM MONITORING (/api/v1/monitoring)
// ============================================================================
monitoringRouter.get('/stream', (req, res: Response): void => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });
  const channel = String(req.query.channel || 'global');
  const unsub = subscribeGovernmentSse(channel, res);
  res.write(`event: CONNECTED\ndata: ${JSON.stringify({ channel, timestamp: new Date().toISOString() })}\n\n`);
  const heartbeat = setInterval(() => {
    try {
      res.write(`: heartbeat ${Date.now()}\n\n`);
    } catch {
      clearInterval(heartbeat);
    }
  }, 20000);
  req.on('close', () => {
    clearInterval(heartbeat);
    unsub();
  });
});

monitoringRouter.get('/modules', authenticateToken, async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const [modStatuses, alerts, feedbacks, appointments, beds, ruralReqs] = await Promise.all([
      db.moduleHealthStatus.findMany({ take: 60 }),
      db.healthcareAlert.findMany({ take: 200 }),
      db.serviceFeedback.findMany({ take: 200 }),
      db.appointment.findMany({ take: 150 }),
      db.bed.findMany({ take: 150 }),
      db.ruralHealthcareRequest.findMany({ take: 150 }),
    ]);

    const MODULES_28 = [
      'PATIENT', 'DOCTOR', 'HOSPITAL', 'RECEPTION', 'NURSING', 'IPD_ICU', 'OPERATION_THEATRE',
      'HR_STAFF', 'PHARMACY_ADMIN', 'PHARMACIST_POS', 'SUPPLIER', 'DIAGNOSTIC_LAB', 'LAB_TECHNICIAN',
      'EMERGENCY_CONTROL', 'AMBULANCE', 'BLOOD_BANK', 'INSURANCE', 'TELEMEDICINE', 'HOME_CARE',
      'EQUIPMENT_RENTAL', 'VACCINATION', 'FINANCE', 'MULTI_AGENT_AI', 'MEDVISION_AI',
      'PREDICTIVE_ANALYTICS', 'MAINTENANCE', 'SUPPORT_GRIEVANCE', 'SUPER_ADMIN', 'RURAL_PHC',
    ];

    const byId = new Map<string, any>();
    for (const m of modStatuses) byId.set(m.moduleId, m);

    const modules = MODULES_28.map((id) => {
      const m = byId.get(id);
      const mAlerts = alerts.filter((a: any) => String(a.sourceModule || '').toUpperCase().includes(id.split('_')[0]) && a.status !== 'RESOLVED');
      const mFb = feedbacks.filter((f: any) => String(f.moduleId || '').toUpperCase() === id);
      const lastAt = m?.lastEventAt || m?.updatedAt || new Date().toISOString();
      return {
        moduleId: id,
        name: id.replace(/_/g, ' '),
        status: mAlerts.some((a: any) => a.severity === 'CRITICAL') ? 'ALERTING' : m?.status || 'OPERATIONAL',
        freshness: computeFreshness(lastAt),
        activeAlerts: mAlerts.length,
        avgFeedbackRating: mFb.length ? Math.round((mFb.reduce((s: number, x: any) => s + Number(x.rating || 0), 0) / mFb.length) * 10) / 10 : null,
        feedbackCount: mFb.length,
        lastUpdatedAt: lastAt,
      };
    });

    res.json({
      success: true,
      lastUpdatedAt: new Date().toISOString(),
      operationalSummary: {
        totalModulesMonitored: modules.length,
        totalAppointmentsTracked: appointments.length,
        totalBedsTracked: beds.length,
        totalRuralRequests: ruralReqs.length,
      },
      modules,
    });
  } catch (err) {
    sendRouteError(res, err, 'Failed to fetch module monitoring metrics.');
  }
});

monitoringRouter.get('/resources', authenticateToken, requireRole(GOV_ALERT_ROLES), async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const [facilities, inventories, bloodUnits, ambulances] = await Promise.all([
      db.healthcareFacility.findMany({ take: 200 }),
      db.inventory.findMany({ take: 250 }),
      db.bloodInventory.findMany({ take: 150 }).catch(() => []),
      db.ambulance.findMany({ take: 100 }).catch(() => []),
    ]);
    res.json({
      success: true,
      lastUpdatedAt: new Date().toISOString(),
      beds: {
        total: facilities.reduce((s: number, f: any) => s + Number(f.totalBeds || 0), 0),
        available: facilities.reduce((s: number, f: any) => s + Number(f.availableBeds || 0), 0),
        icu: facilities.reduce((s: number, f: any) => s + Number(f.icuBeds || 0), 0),
      },
      pharmacy: {
        totalItems: inventories.length,
        lowStockCount: inventories.filter((i: any) => Number(i.totalQuantity || 0) <= Number(i.lowStockThreshold || 20)).length,
      },
      bloodBank: {
        totalUnits: bloodUnits.length,
        availableUnits: bloodUnits.filter((u: any) => u.status === 'AVAILABLE').length,
      },
      ambulances: {
        totalUnits: ambulances.length,
        availableUnits: ambulances.filter((a: any) => a.status === 'AVAILABLE').length,
      },
    });
  } catch (err) {
    sendRouteError(res, err, 'Failed to load government resource monitoring.');
  }
});

monitoringRouter.get('/database', authenticateToken, requireRole(GOV_ALERT_ROLES), async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  const dbMetrics = getGlobalDbMetrics();
  res.json({
    success: true,
    firestoreConfigured: isFirebaseAdminConfigured(),
    mode: isFirebaseAdminConfigured() ? 'CLOUD_FIRESTORE_OR_EMULATOR' : 'MEMORY_DEV_FALLBACK',
    quotaStrategy: 'Event-driven Outbox + Scoped Materialized Summaries + 30s Static Catalog Cache + No Unbounded Polling',
    metrics: dbMetrics,
    checkedAt: new Date().toISOString(),
  });
});

monitoringRouter.get('/integrations', authenticateToken, async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  res.json({
    success: true,
    ...getGovernmentIntegrationsSnapshot(),
  });
});

export default monitoringRouter;
