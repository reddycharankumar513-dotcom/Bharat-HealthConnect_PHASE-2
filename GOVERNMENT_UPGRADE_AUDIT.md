# Bharat HealthConnect — Government Healthcare Ecosystem Upgrade Audit

**Project:** Bharat HealthConnect  
**Repository:** https://github.com/reddycharankumar513-dotcom/Bharat-HealthConnect  
**Live Deployment:** https://bharat-healthconnect.vercel.app/  
**Audit Date:** 2026-12-23  

---

## 1. Existing Architecture Baseline Inventory

### 1.1 Existing 28 Healthcare Dashboards & Core Portals (Web Frontend)
Inspected in `src/App.tsx`, `src/components/common/Sidebar.tsx`, and `IMPLEMENTATION_STATUS.md`:
1. Super Admin (`/admin`)
2. Patient (`/patient`)
3. Doctor (`/doctor`)
4. Hospital Administration (`/hospital`)
5. Reception & OPD (`/receptionist`)
6. Nursing (`/nurse`)
7. IPD, Bed & ICU Management (`/hospital/beds`)
8. Operation Theatre (`/hospital/ot`)
9. Human Resources (`/hr`)
10. Pharmacy Administration (`/pharmacy/admin`)
11. Pharmacist & POS (`/pharmacy`)
12. Medical Supplier (`/supplier`)
13. Diagnostic Laboratory (`/laboratory`)
14. Laboratory Technician (`/laboratory/technician`)
15. Emergency Control Room (`/emergency/control-room`)
16. Ambulance Operator (`/ambulance`)
17. Blood Bank (`/blood-bank`)
18. Insurance (`/insurance`)
19. Telemedicine (`/telemedicine`)
20. Home Healthcare (`/home-care`)
21. Medical Equipment Rental (`/rentals`)
22. Vaccination (`/vaccinations`)
23. Finance (`/finance`)
24. Healthcare Multi-Agent AI (`/assistant`)
25. MedVision AI (`/vision`)
26. Predictive Analytics (`/analytics`)
27. Maintenance & Housekeeping (`/maintenance`)
28. Support & Grievance (`/support`)

### 1.2 Existing RBAC & Roles (`server/src/config/rbac.ts`)
Currently **15 roles**: `CENTRAL_ADMIN`, `HOSPITAL_ADMIN`, `HOSPITAL_RECEPTIONIST`, `DOCTOR`, `NURSE`, `HOSPITAL_STAFF`, `PATIENT`, `PHARMACIST`, `PHARMACY_ADMIN`, `LAB_ADMIN`, `LAB_STAFF`, `SUPPLIER`, `AMBULANCE_OPERATOR`, `BLOOD_BANK_ADMIN`, `INSURANCE_ADMIN`.
- Missing: **Government hierarchy roles** (`NATIONAL_HEALTH_ADMIN`, `STATE_HEALTH_ADMIN`, `DISTRICT_MHO`, `DISTRICT_HEALTH_ADMIN`, `MANDAL_HEALTH_OFFICER`, `PHC_MEDICAL_OFFICER`, `CHC_MEDICAL_OFFICER`, `PUBLIC_HEALTH_OFFICER`, `ASHA_WORKER`, `ANM_WORKER`, `GOVT_PHARMACY_ADMIN`, `GOVT_GRIEVANCE_OFFICER`, `GOVT_HEALTHCARE_AUDITOR`, `EMERGENCY_COORDINATION_OFFICER`) and jurisdiction scoping attributes (`scopeState`, `scopeDistrict`, `scopeMandal`, `scopeFacilityId`).

### 1.3 Existing Database Adapter & Quota Controls (`server/src/db.ts`)
- Cloud Firestore Admin SDK singleton + Prisma-like model API (`firestoreSchemaMeta.ts`).
- AsyncLocalStorage request-scoped read cache, 30s static catalog TTL cache (`STATIC_CATALOG_COLLECTIONS`), `dashboardSummaries` materialized summary collection, `FirestoreQuotaError` (`HTTP 503`, `DATABASE_QUOTA_EXCEEDED`), read/write telemetry headers (`X-Firestore-Reads`, `X-Firestore-Cache-Hits`).
- Missing: Government collections (`states`, `districts`, `mandals`, `villages`, `healthcareFacilities`, `primaryHealthCentres`, `communityHealthCentres`, `ruralHealthcareRequests`, `phcAlerts`, `healthcareAlerts`, `serviceFeedback`, `feedbackAnalysis`, `grievances`, `grievanceEscalations`, `eventOutbox`, `operationalEvents`, `facilityMetrics`, `districtMetrics`, `stateMetrics`, `nationalMetrics`, `publicHealthSignals`, `governmentAuditLogs`, `ashaHomeVisits`, etc.).

### 1.4 Existing Real-Time, AI, Emergency & Notifications
- **Real-time SSE (`server/src/services/emergencyDispatch.ts`)**: Working SSE event streaming (`subscribeEmergencySse`, `publishEmergencyEvent`) and GPS/Routes ETA calculation + Firestore transactions. Needs an event-driven generalized Event Outbox + Real-Time Alert Management Engine + Scoped Summary Synchronization.
- **Notifications (`server/src/routes/notification.routes.ts`)**: Database-backed notifications with `en`/`hi`/`te` translations. Lacks real FCM/SMS/email gateway adapter tracking and delivery acknowledgement state.
- **AI Multi-Agent Orchestrator (`server/src/ai/`)**: 24 agents (`A..X`), RAG knowledge retrieval (`ragEngine.ts`), deterministic red-flag interception (`en`/`hi`/`te`), Python ML service (`ml-service/`) with trained joblib/PyTorch models. Lacks the **14 Government & Rural Healthcare specialist agent responsibilities**.
- **Feedback & Grievances (`server/src/routes/operations.routes.ts`)**: Generic `/operations/support` tickets exist. Missing module-wise interaction-linked feedback forms across all modules, multilingual AI sentiment/topic classification, and multi-tier government grievance escalation (`Department -> Facility -> District -> State -> National`).

---

## 2. Classification Matrix (Phase 1 Audit)

| Capability Area | Current Status | Notes & Planned Upgrade |
| :--- | :--- | :--- |
| **Core 28 Clinical/Operational Dashboards** | **VERIFIED** | Preserved intact; upgrading each with real-time monitoring strip & module-specific feedback drawer. |
| **Auth, RBAC, Consent & Security (`R4`)** | **IMPLEMENTED & VERIFIED** | Extend `rbac.ts` & `auth.ts` with 14 government/community roles and jurisdiction enforcement (`State/District/Mandal/Facility`) blocking unauthorized patient PHI access. |
| **Firestore Quota Protection & Caching** | **IMPLEMENTED & VERIFIED** | Upgrade with Event Outbox, incremental materialized facility/district/state/national summaries, and freshness states (`LIVE`/`RECENTLY_UPDATED`/`DELAYED`/`OFFLINE`/`UNAVAILABLE`). |
| **HL7 FHIR R4 & Consent (`R3`)** | **IMPLEMENTED & VERIFIED** | Preserved; add honest integration adapter status registry for ABDM / ABHA / HFR / HPR / eSanjeevani / HMIS / IHIP / 108 EMS (`NOT_CONFIGURED` / `SANDBOX_AVAILABLE` / etc.). |
| **Category Booking, Rx PDF, Pharmacy, Labs (`R1`)** | **IMPLEMENTED & VERIFIED** | Preserved and connected to event-driven operational metrics & alerts. |
| **Government Hierarchy & Command Centres** | **MISSING** | Build National (`/gov/national`), Andhra Pradesh State (`/gov/state`), District & Mandal (`/gov/district`), Facility/PHC Overview (`/gov/phc`) dashboards with interactive India/AP SVG drill-down (`India -> State -> District -> Mandal -> Facility -> Department`) and PDF/Excel/CSV export. |
| **Verified Facility Registry & Spatial PHC Engine** | **MISSING** | Implement geohash + bounding/haversine + capability/operating-hours/freshness/jurisdiction PHC selection engine + verified facility registry (explicitly flagged synthetic baseline). |
| **Rural Requests & PHC Alert Auto-Escalation** | **MISSING** | Implement full 13-state lifecycle (`REQUEST_CREATED -> ... -> COMPLETED/ESCALATED`) with configurable escalation windows, immediate `108/112` guardrail, and persistent delivery logs. |
| **ASHA / ANM Mobile-First & Offline Workspace** | **MISSING** | Build web mobile-first `/asha` workspace + IndexedDB offline queue & sync engine + extend Expo SQLite sync in `mobile/`. |
| **Unified Real-Time Alert Engine** | **MISSING** | Build central deduplicated event-driven `healthcareAlerts` engine with severity rules, acknowledgement, assignment, resolution, and SSE push. |
| **Module-Wise Feedback + NLP Intelligence** | **MISSING** | Build configurable per-module feedback templates (Doctor, Hospital, PHC, Pharmacy, Lab, Ambulance, AI, etc.) + multilingual (`en`/`hi`/`te`/code-mixed) NLP analyzer with human-review override. |
| **Multi-Tier Government Grievance Escalation** | **PARTIALLY_IMPLEMENTED** | Basic `/operations/support` exists; implement dedicated `/api/v1/grievances` with SLA deadlines, `SUBMITTED -> CLOSED` + `ESCALATED`/`REOPENED`, 5-tier escalation hierarchy, and appeal workflows. |
| **Government AI Specialists & Public Health Signals** | **MISSING** | Extend `agentRegistry.ts`, `secureTools.ts`, and `orchestrator.ts` with 14 government/rural specialist capabilities; add chronological forecasting & signal detection disclosures. |
| **Live Production Firestore Quota / External Keys** | **EXTERNALLY_BLOCKED** | Cloud Firestore free-tier daily quota, live ABDM/eSanjeevani/HMIS sandbox tokens, live SMS/FCM server keys, and live Android device remain external dependencies and are explicitly handled via graceful fallback / honest status indicators (`NOT_CONFIGURED`). |
