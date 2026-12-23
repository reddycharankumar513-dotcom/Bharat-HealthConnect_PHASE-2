# Bharat HealthConnect — Implementation Status Matrix (28 Dashboards & Integrations)

> **One Nation. One Connected Healthcare Ecosystem.**

Status legend:
- **Complete** — Implemented frontend dashboard, backend APIs, database persistence, RBAC guards, and automated test coverage.
- **Partial** — Core workflow implemented locally; specific external partner protocol or UI workflow uses fallback/local ledger.
- **Awaiting Credentials** — Adapter and integration routes are wired cleanly; live external exchange requires production keys (`FIREBASE_*`, `GEMINI_API_KEY`, `ABDM_*`, `GOOGLE_MAPS_*`, `MSG91_*`).
- **Awaiting External Provider Approval** — Regulatory onboarding required before live transaction routing (ABDM Sandbox/Prod, NHCX Insurer API, Live 108 EMRI partner dispatch).
- **Awaiting Clinical Validation** — Safety quality gate and clinician review queue active; automated diagnostic disease inference disabled until clinically validated model weights (`MEDICAL_VISION_API_URL`) are deployed.

---

## 1. All 28 Role-Based Dashboards

| # | Dashboard | Primary Roles | Route | Status | Notes |
|---|---|---|---|---|---|
| 1 | Super Admin & Platform Control | `CENTRAL_ADMIN` | `/admin` | Complete | Users, multi-role assignment, verification queue, feature flags, AI evals, audit logs. |
| 2 | Patient Portal | `PATIENT` | `/patient` | Complete | Profile, allergies, family dependents, hospital/doctor search, queue, Rx, EHR, SOS, offline invoices. |
| 3 | Doctor Clinical Console | `DOCTOR` | `/doctor` | Complete | Appointments, OPD queue, e-Rx, lab referrals, ward rounds, clinical notes, telemedicine. |
| 4 | Hospital Administration | `HOSPITAL_ADMIN` | `/hospital` | Complete | Branches, departments, doctors, staff, OPD/IPD, OT, beds, queues, complaints. |
| 5 | Reception & OPD Desk | `HOSPITAL_RECEPTIONIST` | `/receptionist` | Complete | Walk-in intake, appointment check-in, token queue control, visitor logs, offline billing desk. |
| 6 | Nursing Station Hub | `NURSE` | `/nurse` | Complete | Assigned ward patients, vitals, nurse tasks, MAR & clinical shift coordination. |
| 7 | IPD, Bed & 3D ICU Management | `HOSPITAL_ADMIN`, `NURSE`, `STAFF` | `/hospital/beds` | Complete | Real-time bed grid, Three.js / R3F 3D spatial ward view + 2D reduced-motion fallback, atomic allocation & transfers. |
| 8 | Operation Theatre Console | `HOSPITAL_ADMIN`, `NURSE`, `DOCTOR` | `/hospital/ot` | Complete | OT availability, surgery scheduling, surgical team & perioperative statuses. |
| 9 | HR & Staff Management | `HOSPITAL_ADMIN`, `CENTRAL_ADMIN`, `STAFF` | `/hr` | Complete | Staff onboarding, attendance toggle, shift allocation, leave approvals, payroll prep. |
| 10 | Pharmacy Administration | `PHARMACY_ADMIN` | `/pharmacy/admin` | Complete | Catalogs, batch expiry alerts, QR/barcode stock, supplier POs & order oversight. |
| 11 | Pharmacist & POS Counter | `PHARMACIST` | `/pharmacy` | Complete | Barcode scanning, Rx verification, cart, atomic batch deduction, offline invoice & ledger. |
| 12 | Medical Supplier Portal | `SUPPLIER` | `/supplier` | Complete | Supplier verification, stock, purchase order approvals, dispatch & goods receipts. |
| 13 | Diagnostic Laboratory | `LAB_ADMIN` | `/laboratory` | Complete | Test catalog, packages, home collection, sample tracking, PDF reports & versioning. |
| 14 | Laboratory Technician Bench | `LAB_STAFF`, `LAB_ADMIN` | `/laboratory/technician` | Complete | Barcode sample lookup, accept/reject specimen, QC toggle & result submission. |
| 15 | Emergency Control Room | `CENTRAL_ADMIN`, `HOSPITAL_ADMIN`, `AMBULANCE_OPERATOR`, `HOSPITAL_RECEPTIONIST` | `/emergency/control-room` | Complete | Live SOS map, unanswered escalations, manual dispatch, hospital ED pre-alerts, 112/108 bridge. |
| 16 | Ambulance Operator Dispatch | `AMBULANCE_OPERATOR` | `/ambulance` | Awaiting External Provider Approval | Full atomic dispatch accept/decline, audible alert, GPS & trip completion built; pre-seeded vehicles use labeled `SYNTHETIC` demo fleets until real 108 EMS partners onboard. |
| 17 | Blood Bank Management | `BLOOD_BANK_ADMIN` | `/blood-bank` | Complete | Blood group/component stock, donor eligibility registry, expiry tracking, hospital requisitions. |
| 18 | Health Insurance & TPA Desk | `INSURANCE_ADMIN` | `/insurance` | Partial / Awaiting External Provider Approval | Internal policy, claim creation & adjudication complete; live real-time insurer verification awaits NHCX onboarding (`NHCX_API_KEY`). |
| 19 | Telemedicine Consultations | `PATIENT`, `DOCTOR`, `HOSPITAL_ADMIN` | `/telemedicine` | Complete (WebRTC Awaiting Credentials) | Scheduling, chat & shared record sessions work natively; Agora/Twilio room tokens require keys. |
| 20 | Home Healthcare Coordination | `PATIENT`, `NURSE`, `STAFF` | `/home-care` | Complete | Nursing, physio, doctor visits & home sample bookings backed by DB. |
| 21 | Medical Equipment Rental | `PATIENT`, `SUPPLIER`, `HOSPITAL_ADMIN` | `/rentals` | Complete | Wheelchair/oxygen/bed rental availability, booking, return workflow & offline invoices. |
| 22 | Vaccination & Cold-Chain | `PATIENT`, `NURSE`, `HOSPITAL_ADMIN` | `/vaccinations` | Complete | Vaccination centers, dose records, batch tracking & certificate history. |
| 23 | Offline Billing & Finance | `CENTRAL_ADMIN`, `HOSPITAL_ADMIN`, `HOSPITAL_RECEPTIONIST`, `PATIENT` | `/admin/finance`, `/patient/payments` | Complete | Online payment gateways removed from checkout UI; supports offline CASH/POS/NEFT/TPA settlement (`POST /api/payments/record-offline`), invoices, refunds & immutable double-entry ledger. |
| 24 | Healthcare Multi-Agent AI Hub | All Roles | `/assistant` | Complete (Gemini Awaiting Credentials) | 24 specialist agent records (A–X covering all 26 emergency & clinical responsibilities), human approvals, safety red-flags, budget & eval tracking. |
| 25 | Medical Computer Vision | `DOCTOR`, `PATIENT`, `HOSPITAL_ADMIN`, `CENTRAL_ADMIN` | `/vision` | Awaiting Clinical Validation | Python FastAPI quality check & clinician review queue built; unvalidated disease auto-diagnosis intentionally disabled until clinical weights deploy. |
| 26 | Predictive Healthcare Analytics | `HOSPITAL_ADMIN`, `CENTRAL_ADMIN`, `PHARMACY_ADMIN`, `LAB_ADMIN` | `/analytics` | Complete | Admission & resource forecasting with 95% confidence bounds, MAE/RMSE metrics & explicit synthetic/insufficient-data notices. |
| 27 | Maintenance & Housekeeping | `HOSPITAL_ADMIN`, `STAFF`, `NURSE` | `/maintenance` | Complete | Equipment preventive calibration, bed cleaning verification gate & CBWTF bio-waste manifests. |
| 28 | Support & Grievance Redressal | All Roles | `/support` | Complete | Ticket creation, priority/SLA escalation, hospital grievances & resolution audit trail. |
| 29 | National Healthcare Command Centre | `NATIONAL_HEALTH_ADMIN`, `STATE_HEALTH_ADMIN`, `PUBLIC_HEALTH_OFFICER` | `/gov/national` | Complete | Interactive SVG India state map, state->facility drilldown, strictly PHI-redacted operational aggregates. |
| 30 | Andhra Pradesh State Command Centre | `STATE_HEALTH_ADMIN`, `DISTRICT_MHO`, `PUBLIC_HEALTH_OFFICER` | `/gov/state` | Complete | District performance, mandal accessibility, recommendations, signals, 7d forecasts & CSV/Excel/PDF exports. |
| 31 | District, Mandal & PHC Coordination | `DISTRICT_MHO`, `MANDAL_HEALTH_OFFICER`, `PHC_MEDICAL_OFFICER`, `CHC_MEDICAL_OFFICER` | `/gov/district`, `/gov/phc` | Complete | 13-stage rural request lifecycle (Acknowledge, Assign ASHA, Refer CHC, Escalate, Complete) & deduplicated alerts. |
| 32 | Rural Assistance & ASHA Mobile Workspace | Citizens, `ASHA_WORKER`, `ANM_WORKER` | `/gov/rural`, `/asha` | Complete | Geohash + capability intelligent PHC selection, `108/112` safety banner, 360px field UI & IndexedDB/SQLite offline sync. |
| 33 | Gov Grievances, Feedback NLP & Observability | `GOVT_GRIEVANCE_OFFICER`, Officers, All Roles | `/gov/grievances`, `/gov/monitoring` | Complete | 5-tier grievance escalation, `en`/`hi`/`te`/code-mixed NLP feedback w/ human override, 28+ module SSE health & honest adapter registry. |

---

## 2. External Integration Readiness

| Integration | Env Vars Required | Current Operating Mode |
|---|---|---|
| Firebase Firestore, Auth & Storage | `FIREBASE_PROJECT_ID`, `FIREBASE_DATABASE_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `FIREBASE_STORAGE_BUCKET`, `DATABASE_PROVIDER=FIREBASE_FIRESTORE`, `VITE_FIREBASE_*` | Primary Named Cloud Firestore database (`db.ts`), Firebase Admin token verification & Google Sign-In, private Storage uploads, and live SOS `onSnapshot` listeners. Security rules defined in [firestore.rules](firestore.rules), [firestore.indexes.json](firestore.indexes.json), and [storage.rules](storage.rules). |
| Multi-Provider AI Gateway (Gemini Primary + OpenAI/Anthropic/Groq Fallbacks) | `GEMINI_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GROQ_API_KEY` | Unified gateway ([server/src/ai/llmGateway.ts](server/src/ai/llmGateway.ts)) with dynamic `/models` discovery, circuit breakers, timeouts, PHI fallback isolation, budget caps & Super Admin monitoring (`/admin/integrations`). Emergency dispatch works independently of AI availability. |
| Trusted Medical Search Grounding | `SEARCH_API_KEY` | SearchApi.io (`google`) prioritizing WHO/ICMR/MoHFW/PubMed with untrusted-content & prompt-injection sanitization ([server/src/ai/medicalSearch.ts](server/src/ai/medicalSearch.ts)). |
| Python FastAPI ML & Vision | `MEDICAL_VISION_API_URL`, `MEDICAL_VISION_API_KEY` | Microservice implemented in [ml-service/main.py](ml-service/main.py); falls back cleanly to local safety gates when unset. |
| Google Maps Routes & Discovery | `GOOGLE_MAPS_SERVER_API_KEY`, `VITE_GOOGLE_MAPS_API_KEY` | Unified hospital/pharmacy/lab/blood-bank discovery (`/api/hospital/discover-nearby`), Google Routes ETA (`computeRoutes`) & live Maps Embed when keys are configured; falls back cleanly to Haversine estimate when unset. |
| ABDM / ABHA / NHCX | `ABDM_CLIENT_ID`, `ABDM_CLIENT_SECRET`, `NHCX_API_KEY`, `FHIR_BASE_URL` | Internal ABHA Consent Ledger + full HL7 FHIR R4 Bundle Export/Import (`Patient`, `Encounter`, `Condition`, `MedicationRequest`, `DiagnosticReport`, `Observation`, `Immunization`) + live verified `hapi.fhir.org/baseR4` `$validate` (`valid: true`) & `POST /Bundle` exchange (`201`); live ABDM sandbox awaits institutional keys. |
| Online Payment Gateways | Disabled | Intentionally disabled per system mandate (`OFFLINE_BILLING_ONLY=true`). |
