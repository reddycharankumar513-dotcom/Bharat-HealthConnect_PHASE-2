# Bharat HealthConnect — Complete Screenshot Capture Report

**Project:** Bharat HealthConnect  
**Team:** HealthSync (`HWA26-37YJ`)  
**Competition:** HackWithAditya 2026  
**Production URL:** https://bharat-healthconnect.vercel.app/  
**Repository:** https://github.com/reddycharankumar513-dotcom/Bharat-HealthConnect  
**Capture Window (UTC):** `2026-12-20T05:09:31.055Z` → `2026-12-20T05:15:44.918Z`

---

## 1. Executive Summary & Environment Disclosure

| Metric | Value |
| :--- | :--- |
| **Total Unique Screenshots** | **129** (verified **129/129 unique MD5 hashes**, 0 byte-identical duplicates) |
| **`PRODUCTION` Screenshots** | **17** (public pages, health check, auth screens, responsive desktop/laptop/tablet/mobile/360px) |
| **`LOCAL_DEMO` Screenshots** | **112** (compiled `dist/` + `server/dist/` seeded deterministically via `runModularSeed('standard')`) |
| **Browser Engine** | Playwright Chromium Headless |
| **JavaScript / React Page Errors** | **0** across all 129 captured screens |
| **Production `/api/health` Probe** | HTTP `200` (`authReady: true`) |
| **Production `/api/v1/categories` Probe** | HTTP `503` (Cloud Firestore Spark daily quota exhausted at capture time) |

> [!IMPORTANT]
> **Production Quota & Demo Environment Honesty:**
> Live Cloud Firestore Spark daily quota on `https://bharat-healthconnect.vercel.app/` was exhausted (`HTTP 503`) during the capture run. Per Phase 14 integrity rules, the live deployment was not stressed with repeated login loops or writes. All **17 `PRODUCTION`** screenshots faithfully depict the live deployment (including its graceful `503` service-availability banner). All **112 `LOCAL_DEMO`** screenshots were captured against the actual compiled frontend (`dist/`) and compiled Express backend (`server/dist/index.js`) populated once via `runModularSeed('standard')`, and are clearly labeled `LOCAL_DEMO`.

---

## 2. Deliverable Artifacts Generated

1. **Categorized PNG Collection:** [`project-screenshots/`](file:///d:/Projects/health%20care/project-screenshots) (37 taxonomy folders)
2. **Packaged ZIP Archive:** [`Bharat_HealthConnect_All_Screenshots.zip`](file:///d:/Projects/health%20care/Bharat_HealthConnect_All_Screenshots.zip) (`25.85 MB`)
3. **Formatted Multi-Page PDF Report:** [`Bharat_HealthConnect_Screenshot_Report.pdf`](file:///d:/Projects/health%20care/Bharat_HealthConnect_Screenshot_Report.pdf) (`26.49 MB`, `79 pages`, clickable Table of Contents, figure numbers, metadata, embedded images, page footer numbers)
4. **Searchable Interactive HTML Gallery:** [`SCREENSHOT_INDEX.html`](file:///d:/Projects/health%20care/SCREENSHOT_INDEX.html) (searchable/filterable across folders, roles, and `PRODUCTION`/`LOCAL_DEMO`)
5. **Machine-Readable Inventory CSV:** [`SCREENSHOT_INVENTORY.csv`](file:///d:/Projects/health%20care/SCREENSHOT_INVENTORY.csv) (`129` figure rows)
6. **Playwright Automation & Builder Scripts:** [`scripts/capture-screenshots.mjs`](file:///d:/Projects/health%20care/scripts/capture-screenshots.mjs) and [`scripts/build-screenshot-deliverables.mjs`](file:///d:/Projects/health%20care/scripts/build-screenshot-deliverables.mjs)

---

## 3. Folder-by-Folder Screenshot Coverage (37 Categories)

| Folder | Captures | Environments | Highlights |
| :--- | :---: | :--- | :--- |
| `01-Landing-Page` | 11 | `PRODUCTION`, `LOCAL_DEMO` | Hero, Ecosystem Bento, Architecture fold, Role Directory, 3D Showcase, Prod Hospitals `503` notice, Seeded Hospitals/Detail/Doctors |
| `02-Authentication` | 4 | `PRODUCTION`, `LOCAL_DEMO` | Login screen, Patient & Provider registration, Forgot password |
| `03-Patient` | 19 | `LOCAL_DEMO` | Patient command dashboard, Rural mode, 7-step Category Booking Wizard (Steps 1–7 w/ `BHC-APT` token), Records Timeline, `BHC-RX` PDF modal viewer, Dispensed Ledger, Admissions, Imaging, Report Analyzer, Notifications |
| `04-Doctor` | 6 | `LOCAL_DEMO` | Clinical cockpit, Diagnostic referrals (`BHC-REQ`), E-Prescription composer, Appointments, Slot availability, Inpatients |
| `05-Hospital` | 6 | `LOCAL_DEMO` | Hospital Command Center, Departments, Staff Roster, Wards, Complaints Desk, Hospital Staff Operations |
| `06-Reception` | 2 | `LOCAL_DEMO` | Receptionist OPD Check-In & Live Smart Queue Display Board (`/hospital/queues`) |
| `07-Nursing` | 1 | `LOCAL_DEMO` | Nursing station & medication administration |
| `08-IPD-ICU` | 3 | `LOCAL_DEMO` | IPD Bed Matrix & 3D Ward View, Admissions/Discharges, ICU Monitoring |
| `09-Operation-Theatre` | 1 | `LOCAL_DEMO` | OT Surgical Scheduling Board |
| `10-Human-Resources` | 1 | `LOCAL_DEMO` | HR Roster & Shift Scheduling |
| `11-Pharmacy` | 5 | `LOCAL_DEMO` | Pharmacy Admin Executive Dashboard (`/pharmacy/admin`), Batch Inventory, Pharmacist POS, QR Rx Scanner Modal, Orders Fulfillment |
| `12-Medicine-Marketplace` | 2 | `LOCAL_DEMO` | Patient Medicine Marketplace (`/patient/marketplace`) & Order Tracking (`/patient/orders`) |
| `13-Supplier` | 3 | `LOCAL_DEMO` | Purchase Orders, Wholesale Catalog, Dispatched Shipments Tracker |
| `14-Diagnostics` | 3 | `LOCAL_DEMO` | Lab Admin Kanban Dashboard, Sample Tracking Ledger (`BHC-SMP`), Diagnostic Catalog |
| `15-Lab-Technician` | 2 | `LOCAL_DEMO` | Lab Technician Workbench (`/laboratory/technician`) & Embedded Report PDF Viewer/Download Modal (`BHC-LAB-20261218-000001`) |
| `16-Emergency` | 2 | `LOCAL_DEMO` | Emergency Control Room Command & Patient SOS Dispatch (clearly labeled synthetic fleet + 112/108 notice) |
| `17-Ambulance` | 1 | `LOCAL_DEMO` | Ambulance Operator Dispatch Console |
| `18-Blood-Bank` | 1 | `LOCAL_DEMO` | Blood Bank Component Inventory |
| `19-Insurance` | 1 | `LOCAL_DEMO` | Health Insurance Claims Adjudication |
| `20-Telemedicine` | 1 | `LOCAL_DEMO` | Telemedicine Video Consultation Portal |
| `21-Home-Healthcare` | 1 | `LOCAL_DEMO` | Home Nursing & Visit Scheduling |
| `22-Equipment-Rental` | 1 | `LOCAL_DEMO` | Medical Equipment Rental Marketplace |
| `23-Vaccination` | 1 | `LOCAL_DEMO` | Immunization & Vaccination Registry |
| `24-Finance` | 6 | `LOCAL_DEMO` | Revenue Analytics, Invoices Directory, Offline Cashier Desk, PM-JAY & Claims, Refunds Queue, Immutable Ledger |
| `25-Healthcare-AI` | 6 | `LOCAL_DEMO` | Grounded WHO/ICMR Chat, Deterministic Emergency Red-Flag (`112/108`), Multi-Agent Router, PHI Guardrails, AI Insights Hub, 30-Q Faculty Evaluation Workbench (`PENDING_FACULTY_REVIEW`) |
| `26-MedVision-AI` | 4 | `LOCAL_DEMO` | Chest X-Ray Dark Workstation, Side-by-Side Clinical Review, Upload Queue (Dermatology), Fundus/Retinal mode — safely gated without unvalidated clinical inference |
| `27-Predictive-Analytics` | 1 | `LOCAL_DEMO` | Capacity & Disease Demand Forecasting |
| `28-Maintenance` | 2 | `LOCAL_DEMO` | Maintenance Engineering & Housekeeping Bed Sanitization |
| `29-Support` | 2 | `LOCAL_DEMO` | Patient Support Portal & Admin Dispute Redressal |
| `30-Super-Admin` | 2 | `LOCAL_DEMO` | Central Platform Command & Dynamic Trilingual Medical Categories Management |
| `31-FHIR` | 5 | `LOCAL_DEMO` | HL7 FHIR R4 Export Controls, Exported FHIR R4 Bundle JSON (17 resources), Consent Manager, Record Access Audit, Doctor FHIR Import |
| `32-Security` | 5 | `LOCAL_DEMO` | Admin Security & Audit Logs, Provider Verification Queue, Masked AI Integrations Telemetry, Live RBAC HTTP `403` Enforcement Evidence, Cryptographic QR Verification (`BHC-VRF-*`) |
| `33-Multilingual` | 5 | `LOCAL_DEMO` | Hindi (`hi-IN`) Portal, Telugu (`te-IN`) Portal, Telugu AI Assistant, Onboarding Wizard Step 1 & Step 2 |
| `34-Offline-Mode` | 1 | `LOCAL_DEMO` | Browser Offline Event Simulation on Patient Portal |
| `35-Mobile-Responsive` | 10 | `PRODUCTION`, `LOCAL_DEMO` | Desktop `1920x1080`, Laptop `1440x900` (`/doctors`), Tablet `768x1024`, Mobile `390x844`, Small Mobile `360x800` (Prod + Patient Light/Dark + Doctor + Pharmacy + Lab Tech) |
| `36-Native-Mobile-App` | **0** | `BLOCKED` | Expo source & `mobile/Bharat-HealthConnect-v1.0.0-arm64.apk` exist in repo, but **0 ADB devices** and **no Android Emulator** are present on the host OS. No fake web screenshots placed here. |
| `37-Phase2-Verification` | 2 | `PRODUCTION`, `LOCAL_DEMO` | Live Production `/api/health` JSON verification & Admin Phase-2 Requirement Verification Matrix |

---

## 4. Defects Identified & Fixed During Verification

While automating the capture run against compiled production code (`dist/`), telemetry identified two real frontend runtime crash bugs in addition to route path alignment inside the test runner:
1. **`HospitalBedDashboard.tsx`**: `getStatusBadge(bed.status)` omitted normalization and a `default` branch, throwing `Cannot read properties of undefined (reading 'bg')` on `/hospital/beds` when seeded statuses varied. Fixed with uppercase normalization and a safe `default` badge return.
2. **`LabCatalogPage.tsx`**: Filtered search accessed `t.code.toLowerCase()` when `code` could be omitted on seeded catalog payloads, throwing `Cannot read properties of undefined (reading 'toLowerCase')`. Fixed with optional fallback `((t as any).code || (t as any).testCode || '')`.
3. **PDF Viewer Worker MIME Configuration in Local Capture Proxy**: Serving `.mjs` worker modules (`pdf.worker.min-*.mjs`) without `application/javascript` blocked PDF canvas rendering; adding `.mjs` MIME mapping allowed full multi-page PDF canvas screenshots (`03-Patient/14`, `15-Lab-Technician/02`) to render completely.
