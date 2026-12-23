# Bharat HealthConnect — REST API Documentation (`API_DOCUMENTATION.md`)

**Base URL (Dev):** `http://localhost:5000/api` (Versioned clinical surface mounted at `/api/v1/*`)  
**Production URL:** `https://bharat-healthconnect.vercel.app/api`  
**Authentication:** Bearer JWT or Firebase ID Token (`Authorization: Bearer <token>`)

---

## Key Endpoint Groups

### 1. Authentication & Security (`/api/auth`, `/api/admin`)
| Method & Path | Role Access | Description |
|---|---|---|
| `POST /api/auth/login` | Public | Authenticates user, checks status, issues revocable session JWT |
| `POST /api/auth/firebase-session` | Public | Verifies Firebase ID token (`verifyIdToken`) & returns app session + role redirect |
| `POST /api/auth/register` | Public | Registers Patient or pending Provider (blocks self-assigned Admin roles) |
| `GET /api/admin/audit-logs` | `CENTRAL_ADMIN` | Paginated & filterable (`action`, `role`, `search`) audit events |

### 2. R1 Clinical 4-Role Workflow (`/api/v1/*`)
| Method & Path | Role Access | Description |
|---|---|---|
| `GET /api/v1/appointments/doctors` | Public | Discover verified hospitals & doctors |
| `POST /api/v1/appointments` | `PATIENT`, Staff | Atomic appointment slot booking (`409` on conflict) + OPD Invoice + Doctor notification |
| `POST /api/v1/consultations` | `DOCTOR` (only) | Signs clinical summary, issues `Prescription` + `PrescriptionItem`s, optional lab referrals, syncs `MedicalRecord` |
| `GET /api/v1/prescriptions` | Patient, Doctor, Pharmacy | Role-scoped list of doctor-issued e-prescriptions |
| `POST /api/v1/pharmacy/prescriptions/:id/dispense` | `PHARMACIST`, `PHARMACY_ADMIN` | Atomic `$transaction`: blocks double-dispense (`409`), expired batches, negative stock; logs `InventoryTransaction` |
| `POST /api/v1/labs/bookings/:id/results` | `LAB_STAFF`, `LAB_ADMIN` | Enters structured quantitative analytes (value, unit, ref range) & notifies patient |
| `GET /api/v1/patients/:id/records` | Owner / Consented Clinician | Unified PHR (`medicalRecords`, `prescriptions`, `reports`, `consultations`) w/ `RecordAccessAudit` |

### 3. R2 Curated Medical AI, RAG & Report Analyzer (`/api/ai`)
| Method & Path | Role Access | Description |
|---|---|---|
| `POST /api/ai/orchestrator/chat` | Authenticated | Routes query across deterministic Red-Flag engine + Curated WHO/ICMR RAG + Specialist Agents |
| `POST /api/ai/report-analyzer` | Authenticated | Evaluates diagnostic analytes against explicit units & printed reference ranges; cites curated RAG guidelines |
| `POST /api/ai/report-analyzer/extract-file` | Authenticated | Extracts readable text from sample `.txt`/`.pdf` uploads with confidence score & editable table support |

### 4. R3 HL7 FHIR R4 Exchange (`/api/v1/fhir/*` & `/api/interoperability/*`)
| Method & Path | Role Access | Description |
|---|---|---|
| `GET /api/v1/fhir/patient/:id` | Owner / Consented Doctor | Exports HL7 FHIR R4 Bundle (`Patient`, `Encounter`, `Condition`, `MedicationRequest`, `DiagnosticReport`, `Observation`, `Immunization`) |
| `POST /api/v1/fhir/import` | Owner / Consented Doctor | Imports HL7 FHIR R4 Bundle with schema validation (`400`), duplicate prevention, and `AuditLog` |
| `GET /api/v1/fhir/hapi/status` | Authenticated | Checks connectivity to `FHIR_BASE_URL` (`https://hapi.fhir.org/baseR4` default) |
| `POST /api/v1/fhir/hapi/validate` | Authenticated | Validates FHIR R4 Bundle via `${FHIR_BASE_URL}/Bundle/$validate` with local schema fallback |

### 5. Emergency SOS (`/api/emergency`)
| Method & Path | Role Access | Description |
|---|---|---|
| `POST /api/emergency/sos` | **Public (No login/payment)** | Captures GPS/manual location, discovers nearest verified ambulances, sends operator alerts |

### 6. Government Command & Analytics (`/api/v1/government/*`)
| Method & Path | Role Access | Description |
|---|---|---|
| `GET /api/v1/government/national/overview` | `NATIONAL_HEALTH_ADMIN`, `STATE_HEALTH_ADMIN`, `PUBLIC_HEALTH_OFFICER`, Auditor, Central Admin | PHI-redacted India-wide state aggregates & facility/resource summary |
| `GET /api/v1/government/states/:stateId/overview` | Jurisdiction-scoped Govt Roles | District performance, mandal accessibility & resource recommendations (`AP` Pilot supported) |
| `GET /api/v1/government/districts/:districtId/overview` | Jurisdiction-scoped Govt Roles | District facilities, pending PHC requests, alerts, grievances & ASHA visits |
| `GET /api/v1/government/mandals/:mandalId/overview` | Jurisdiction-scoped Govt Roles | Block/Mandal villages, PHCs/sub-centres & rural outreach ledger |
| `GET /api/v1/government/facilities/:facilityId/overview` | Jurisdiction-scoped Govt Roles | Verified facility profile, bed/staff readiness & module telemetry |
| `GET /api/v1/government/public-health/signals` & `POST .../review` | Public Health Officer / DMHO | Watch signals clearly marked pending epidemiologist review (never unverified outbreaks) |
| `GET /api/v1/government/forecasting` & `GET .../reports/export` | Jurisdiction-scoped Govt Roles | Chronological 7-day baseline forecast & configurable CSV / Excel (`.xls`) / PDF exports |

### 7. Rural Healthcare, PHC Alerts & ASHA Offline Sync (`/api/v1/rural/*`)
| Method & Path | Role Access | Description |
|---|---|---|
| `GET /api/v1/rural/facilities/nearby` | Public | Geohash + capability + operating hours + freshness intelligent PHC selection |
| `POST /api/v1/rural/requests` | Authenticated | Creates `BHC-RUR-*`, checks deterministic `108/112` urgency & sends tracked PHC alert |
| `POST /api/v1/rural/requests/:id/acknowledge` / `assign` / `refer` / `escalate` / `complete` | PHC/CHC/District/ASHA | Full 13-stage lifecycle & escalation workflow |
| `GET /api/v1/rural/asha/workspace`, `POST .../visits`, `POST .../sync` | `ASHA_WORKER`, `ANM_WORKER`, PHC MO | Mobile-first household visit tracking & idempotent IndexedDB/SQLite offline batch sync |

### 8. Unified Alerts, Module Feedback NLP, Grievances & Monitoring (`/api/v1/*`)
| Method & Path | Role Access | Description |
|---|---|---|
| `GET / POST /api/v1/alerts`, `POST .../acknowledge` / `assign` / `resolve` | Authorized Officers | Deduplicated 18-category operational alert engine with channel delivery ledger |
| `GET /api/v1/feedback/templates/:moduleId`, `POST /api/v1/feedback`, `GET .../analytics`, `PATCH .../review` | Authenticated / Officers | Module-specific feedback (`en`/`hi`/`te`/code-mixed `te-en` NLP) & human review override |
| `GET / POST /api/v1/grievances`, `POST .../assign` / `escalate` / `resolve` / `reopen` | Authenticated / Officers | 5-tier escalation (`DEPARTMENT -> NATIONAL`) with corrective audit trail |
| `GET /api/v1/monitoring/stream` / `modules` / `resources` / `database` / `integrations` | Authenticated / Officers | SSE real-time updates, 28+ module health/freshness matrix, DB quota telemetry & external adapter readiness |
