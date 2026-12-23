# Bharat HealthConnect — Unified Real-Time Alert Management Guide

Implemented in [`server/src/services/governmentEventService.ts`](file:///d:/Projects/health%20care/server/src/services/governmentEventService.ts) and [`server/src/routes/alertsFeedbackGrievances.routes.ts`](file:///d:/Projects/health%20care/server/src/routes/alertsFeedbackGrievances.routes.ts).

## 1. Supported Alert Categories (18 Domains)
- `RURAL_REQUEST`, `EMERGENCY_INCIDENT`, `UNACKNOWLEDGED_PHC_REQUEST`
- `BED_SHORTAGE`, `ICU_CAPACITY_SHORTAGE`, `MEDICINE_SHORTAGE`, `MEDICINE_EXPIRY`
- `BLOOD_COMPONENT_SHORTAGE`, `DIAGNOSTIC_REPORT_DELAY`, `STAFF_SHORTAGE`
- `EQUIPMENT_FAILURE`, `SUPPLIER_DELAY`, `UNRESOLVED_GRIEVANCE`, `VACCINATION_REMINDER`
- `AI_SAFETY_INCIDENT`, `SECURITY_INCIDENT`, `DATABASE_QUOTA_EXHAUSTION`, `SYSTEM_AVAILABILITY_FAILURE`

## 2. Deduplication, Throttling & Honest Delivery Ledger
- Every alert computes a deterministic `dedupKey`. If an unresolved alert already exists with the same key, `createOrDeduplicateAlert()` increments `occurrenceCount` cleanly instead of creating alert storms (`deduplicated: true`).
- `alertDeliveries` logs separate explicit records per channel (`IN_APP_SSE` -> `DELIVERED`, while `SMS_GATEWAY` and `FCM_PUSH` accurately log `NOT_CONFIGURED` when external keys/device tokens are absent).
- Sensitive patient diagnoses or medical details are stripped from alert notifications (`message.slice(0, 180)` reference summary only).
- Priority escalation windows (`escalationMinutes`) drive District/PHC officer acknowledgement (`/api/v1/alerts/:alertId/acknowledge`, `/assign`, `/resolve`).
