# Bharat HealthConnect — Functionality & Telemetry Verification Report

**Project:** Bharat HealthConnect  
**Team:** HealthSync (`HWA26-37YJ`)  
**Live Deployment:** https://bharat-healthconnect.vercel.app/  
**Verification Artifacts:** [`SCREENSHOT_INVENTORY.csv`](file:///d:/Projects/health%20care/SCREENSHOT_INVENTORY.csv), [`_capture_telemetry.json`](file:///d:/Projects/health%20care/project-screenshots/_capture_telemetry.json)

---

## 1. End-to-End Verification Matrix

| Module / Capability | Verification Scope | Environment | Status | Observed Evidence / Findings |
| :--- | :--- | :--- | :--- | :--- |
| **Landing & Public Portals** | `/`, `/roles`, `/experience`, `/verify`, `/emergency`, `/login`, `/register`, `/forgot-password` | `PRODUCTION` | **VERIFIED** | 17 PNG screenshots rendered cleanly with `0` React/JS page errors; `/api/health` returned HTTP `200`. |
| **Responsive Layout Breakpoints** | `1920x1080`, `1440x900`, `768x1024`, `390x844`, `360x800` + Light/Dark Themes | `PRODUCTION` & `LOCAL_DEMO` | **VERIFIED** | Clean adaptive cards, responsive drawers, legible typography at `360px` (`35-Mobile-Responsive/01..10`). |
| **All 28 Role-Based Web Dashboards** | Super Admin, Patient, Doctor, Hospital Admin, Receptionist, Nurse, Hospital Staff, IPD/ICU, OT, HR, Pharmacy Admin, Pharmacist POS, Supplier, Lab Admin, Lab Tech, Emergency Control Room, Ambulance, Blood Bank, Insurance, Telemedicine, Home Care, Equipment Rental, Vaccination, Finance, Multi-Agent AI, MedVision AI, Predictive Analytics, Maintenance, Support | `LOCAL_DEMO` | **VERIFIED (UI)** | Every web dashboard loaded with **0 JS/React crashes** against seeded full-stack data (`runModularSeed('standard')`). |
| **R1 Category Booking Workflow** | 7-step Booking Modal: Category -> Hospital -> Doctor -> Type -> Slot -> Review -> Confirmation | `LOCAL_DEMO` | **VERIFIED** | Completed all 7 wizard steps interactively; generated persistent `BHC-APT-*` booking & OPD queue token (`03-Patient/03..09`). |
| **R1 Prescriptions & Lab PDF Viewer** | `PdfViewerModal` rendering real PDF canvas, Print, Download (`BHC-RX-*`, `BHC-LAB-*`), QR Token | `LOCAL_DEMO` | **VERIFIED** | Confirmed live canvas rendering on both Patient Prescriptions (`03-Patient/14`) and Lab Technician Report Viewer (`15-Lab-Technician/02`). |
| **R2 Grounded AI Copilot & 30Q Eval** | Text chat, Deterministic Chest-Pain Red-Flag (`112/108`), Agents/Privacy tabs, 30Q Workbench | `LOCAL_DEMO` | **VERIFIED (Guardrails)** | Safety escalation triggered before LLM response; faculty evaluation maintains honest `PENDING_FACULTY_REVIEW`. |
| **R2 MedVision AI Clinical Gating** | Dark Imaging Viewer, Side-by-Side controls, Modality selector (`CHEST_XRAY`, `SKIN`, `RETINAL`) | `LOCAL_DEMO` | **SAFE_GATED** | Explicitly disables unvalidated automated disease predictions/heatmaps unless approved weights (`MEDICAL_VISION_API_URL`) are configured. |
| **R3 HL7 FHIR R4 & Consent** | Selective Bundle Export (`17` resources), Consent Manager, Access Audit, Doctor FHIR Import | `LOCAL_DEMO` | **VERIFIED** | Exported live `Bundle` JSON and captured Consent/Provenance controls (`31-FHIR/01..05`). |
| **R4 RBAC & Security Controls** | Audit Logs, Provider Verification, API Secret Masking, Patient-to-Admin `403` Check, QR `/verify/:token` | `LOCAL_DEMO` | **VERIFIED** | Verified HTTP `403 Forbidden` when Patient JWT requested `/api/admin/audit-logs` (`32-Security/04`). |
| **R5 Multilingual & Onboarding** | Hindi (`hi-IN`), Telugu (`te-IN`), English (`en-IN`), 5-step First-Run Onboarding Tour, Offline Simulation | `LOCAL_DEMO` | **VERIFIED (UI)** | Full script switch + interactive Onboarding Step 1->2 transition + `offline` network event resilience verified. |
| **Live Production Cloud Firestore Queries** | `/api/v1/categories`, `/api/hospital/discover-nearby`, `/api/emergency/nearby`, `/api/blood-bank/inventory` | `PRODUCTION` | **BLOCKED_BY_QUOTA** | Live Cloud Firestore Spark daily quota was exhausted (`503` / `500` upstream); frontend showed safe fallback/availability messaging without crashing. |
| **IPD / Bed Operational Sub-APIs** | `/api/beds/admissions`, `/api/beds/waiting-list`, `/api/beds/icu-dashboard`, `/api/beds/cleaning` | `LOCAL_DEMO` | **PARTIAL_API_404** | Telemetry logged HTTP `404` for those four legacy sub-paths while UI pages gracefully rendered empty/2D bed states without crashing. |
| **Google Maps Embed Key Restrictions** | Embedded `maps/embed/v1/place` iframe on `/hospitals` & `/emergency/control-room` | `PRODUCTION` & `LOCAL_DEMO` | **EXTERNAL_403** | External Maps Embed API returned HTTP `403` under headless host referrer constraints; non-blocking to surrounding clinic/fleet UI. |
| **Native Android Mobile App Screens** | `mobile/` (`Expo` app & `Bharat-HealthConnect-v1.0.0-arm64.apk`) | Host Environment | **BLOCKED_BY_DEVICE** | Host had `0` ADB-connected Android phones and no Android Emulator binary installed (`36-Native-Mobile-App/` left empty per honesty rule). |

---

## 2. Telemetry Summary from Automated Capture Run

Extracted directly from [`_capture_telemetry.json`](file:///d:/Projects/health%20care/project-screenshots/_capture_telemetry.json):

- **Total Unhandled Page Errors (`pageerror`):** `0`
- **Total Unique Verified Screenshots:** `129` (`17 PRODUCTION`, `112 LOCAL_DEMO`)
- **Non-2xx Telemetry Events Recorded (`14` total):**
  - **Production Firestore Quota Exhaustion (`4` events):** `503` on `/api/hospital/discover-nearby` (landing hero), `500` on `/api/emergency/nearby` and `/api/blood-bank/inventory` (`/emergency`).
  - **External Google Maps Embed Key (`3` events):** `403` from `google.com/maps/embed/v1/place` on `/hospitals` (prod & local) and `/emergency/control-room`.
  - **Bed Module Missing Sub-Routes (`7` events):** `404` on `/api/beds/admissions`, `/api/beds/waiting-list`, `/api/beds/icu-dashboard`, and `/api/beds/cleaning` during IPD/Nursing/Housekeeping routes.

*(Note: Expected negative test `HTTP 403` on `/api/admin/audit-logs` with patient token was explicitly flagged as an expected security verification assertion.)*
