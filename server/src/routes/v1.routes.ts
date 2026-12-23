import { Router } from 'express';
import appointmentRoutes from './appointment.routes.js';
import pharmacyRoutes from './pharmacy.routes.js';
import labRoutes from './lab.routes.js';
import recordsRoutes from './records.routes.js';
import interopRoutes from './interop.routes.js';
import hospitalRoutes from './hospital.routes.js';
import categoryRoutes, { getDoctorAvailabilityHandler } from './category.routes.js';
import aiRoutes from './ai.routes.js';
import notificationRoutes from './notification.routes.js';
import governmentRoutes from './government.routes.js';
import ruralRoutes from './rural.routes.js';
import {
  alertsRouter,
  feedbackRouter,
  grievancesRouter,
  monitoringRouter,
} from './alertsFeedbackGrievances.routes.js';

const router = Router();

// Versioned REST surface for Phase-2 R1 & R3 requirements
router.use('/categories', categoryRoutes);
router.get('/doctors/:id/availability', getDoctorAvailabilityHandler);
router.use('/hospitals', hospitalRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/consultations', (req, res, next) => {
  req.url = req.url === '/' ? '/consultations' : `/consultations${req.url}`;
  appointmentRoutes(req, res, next);
});
router.use('/prescriptions', (req, res, next) => {
  if (req.method === 'POST' && /^\/[^/]+\/dispense$/.test(req.url)) {
    req.url = `/prescriptions${req.url}`;
    pharmacyRoutes(req, res, next);
    return;
  }
  req.url = req.url === '/' ? '/prescriptions' : `/prescriptions${req.url}`;
  appointmentRoutes(req, res, next);
});
router.use('/pharmacy', pharmacyRoutes);
router.use('/labs', labRoutes);
router.use('/records', recordsRoutes);
router.use('/fhir', interopRoutes);
router.use('/interoperability', interopRoutes);
router.use('/ai', aiRoutes);
router.use('/notifications', notificationRoutes);
router.use('/government', governmentRoutes);
router.use('/rural', ruralRoutes);
router.use('/alerts', alertsRouter);
router.use('/feedback', feedbackRouter);
router.use('/grievances', grievancesRouter);
router.use('/monitoring', monitoringRouter);

// Direct /api/v1/patients/:id/records mount
router.get('/patients/:id/records', (req, res, next) => {
  req.url = `/patients/${req.params.id}/records`;
  recordsRoutes(req, res, next);
});

export default router;
