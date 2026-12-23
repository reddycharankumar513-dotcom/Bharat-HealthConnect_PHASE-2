# Bharat HealthConnect — Government & Ecosystem Role Matrix

Configured in [`server/src/config/rbac.ts`](file:///d:/Projects/health%20care/server/src/config/rbac.ts), enforced in [`server/src/middleware/auth.ts`](file:///d:/Projects/health%20care/server/src/middleware/auth.ts) via `requireRole`, `requirePermission`, and `hasJurisdictionAccess`, and mirrored in [`src/types/index.ts`](file:///d:/Projects/health%20care/src/types/index.ts).

## 1. Government & Community Hierarchy Roles (14 Added Roles)

| Role Code | Level | Jurisdiction Scope | Allowed Portal | PHI Individual Access Policy |
| :--- | :--- | :--- | :--- | :--- |
| `NATIONAL_HEALTH_ADMIN` | National | India-Wide Aggregates | `/gov/national` | **Blocked (`HTTP 403`)** — Aggregates only |
| `STATE_HEALTH_ADMIN` | State | `scopeState` (e.g., `AP`) | `/gov/state` | **Blocked (`HTTP 403`)** — Aggregates only |
| `DISTRICT_MHO` | District | `scopeState` + `scopeDistrict` | `/gov/district` | **Blocked (`HTTP 403`)** — District ops & escalations only |
| `DISTRICT_HEALTH_ADMIN` | District | `scopeState` + `scopeDistrict` | `/gov/district` | **Blocked (`HTTP 403`)** — District capacity & grievances |
| `MANDAL_HEALTH_OFFICER` | Mandal | `scopeState` + `scopeDistrict` + `scopeMandal` | `/gov/district` | **Blocked (`HTTP 403`)** — Mandal PHCs & rural requests |
| `PHC_MEDICAL_OFFICER` | PHC | Assigned `scopeFacilityId` | `/gov/phc` | Consent-gated treating clinician access (`findActiveConsentBetween`) |
| `CHC_MEDICAL_OFFICER` | CHC | Assigned `scopeFacilityId` | `/gov/phc` | Consent-gated treating clinician access (`findActiveConsentBetween`) |
| `PUBLIC_HEALTH_OFFICER` | State | `scopeState` | `/gov/state` | **Blocked (`HTTP 403`)** — De-identified syndromic signals & trends |
| `ASHA_WORKER` | Village | Assigned Village + PHC | `/asha` | Minimum rural outreach notes only (`communityHealthVisits`) |
| `ANM_WORKER` | Sub-Centre | Assigned Sub-Centre + Mandal | `/asha` | Immunization & ANC follow-ups only (no full PHR access) |
| `GOVT_PHARMACY_ADMIN` | State/District | `scopeState` | `/pharmacy/admin` | **Blocked (`HTTP 403`)** — Stock, expiry, shortages |
| `GOVT_GRIEVANCE_OFFICER` | State/District | `scopeState` | `/gov/grievances` | **Blocked (`HTTP 403`)** — Grievances & anonymized feedback NLP |
| `GOVT_HEALTHCARE_AUDITOR` | National | Platform-Wide Read-Only | `/admin/audit` | **Blocked (`HTTP 403`)** — Sanitized audit logs & compliance |
| `EMERGENCY_COORDINATION_OFFICER` | State/District | `scopeState` | `/emergency/control-room` | Emergency logistics coordination only |

*(All 15 existing clinical & operational roles—`CENTRAL_ADMIN`, `HOSPITAL_ADMIN`, `HOSPITAL_RECEPTIONIST`, `DOCTOR`, `NURSE`, `HOSPITAL_STAFF`, `PATIENT`, `PHARMACIST`, `PHARMACY_ADMIN`, `LAB_ADMIN`, `LAB_STAFF`, `SUPPLIER`, `AMBULANCE_OPERATOR`, `BLOOD_BANK_ADMIN`, `INSURANCE_ADMIN`—are preserved completely unchanged.)*
