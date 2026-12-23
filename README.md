# 🏥 Bharat HealthConnect
> **One Nation. One Connected Healthcare Ecosystem.**

Bharat HealthConnect is a centralized digital healthcare platform that unifies patients, hospitals, doctors, hospital staff, pharmacists, diagnostic laboratories, medical suppliers, and central administrators across India under a unified digital healthcare network.

---

## 🌟 Key Highlights & Capabilities

### 1. 🔍 Symptom-Based Doctor Discovery & Instant Booking
- Intelligent symptom search tag cloud (e.g. *Chest pain*, *Fever & chills*, *Persistent cough*, *Joint pain*, *Skin rash*, *Anxiety & depression*).
- Real-time doctor filtering matching specialties, consultation fees, experience, languages spoken (Hindi, Telugu, Tamil, English), and verified qualifications.
- Interactive booking modal with automatic symptom pre-population, live time slot selection, conflict prevention, and atomic slot rescheduling.

### 2. 📱 CRITICAL WORKFLOW 1: QR Code-Based Medicine Stock Management
- **Live Camera & Barcode Scanner**: Built-in camera viewfinder simulation and manual code lookup supporting standard packaging QR codes (e.g. `BHC-QR-AUG-B2401`, `BHC-QR-TEL-T8901`, `BHC-QR-DOL-D9001`).
- **Product & Batch Resolution**: Resolves medicine name, salt, batch number, expiry date, available quantity, unit price, and recall status.
- **Clinical Dispensing Safety**: Blocks dispensing expired or recalled batches; enforces mandatory pharmacist prescription verification for Schedule H/X drugs.
- **Concurrency-Safe Stock Deduction**: Atomic database transaction deducts stock from the specific batch and parent inventory, creates a unique sale record (`SALE-YYYYMMDD-XXXX`), and records a tamper-evident entry in the searchable transaction ledger.
- **Low-Stock Alert Trigger**: Automatically triggers pharmacist alerts and calculates suggested reorder quantities when stock drops below threshold.
- **Printable Batch QR Labels**: Built-in modal to generate and print standardized QR labels for shelves and medicine packaging.

### 3. 🧪 CRITICAL WORKFLOW 2: Diagnostic Lab Report Uploads & Secure Access
- **Phlebotomy Workflow Lifecycle**: 6-stage milestone tracking (`Booked` ➔ `Sample Collected` ➔ `Processing` ➔ `Completed` ➔ `Report Uploaded` ➔ `Available to Patient`).
- **Secure File Uploads**: Client and server validation for PDF and medical images (up to 10MB) stored with randomized UUID keys in private storage (never exposed via public URLs).
- **Patient Report Access**: Dedicated "My Diagnostic Reports" page allowing patients to securely view clinical impressions and download verified PDF reports.
- **Doctor Report Access with Consent**: Authorized doctors can access diagnostic reports only when active patient consent is registered.
- **Controlled Report Correction Workflow**: Preserves revision history (`ReportVersion`) with mandatory clinical correction reasons and patient notifications.

### 4. 🛒 Medicine Marketplace & Stock Synchronization
- Browse participating licensed pharmacies, compare prices, and check live batch availability.
- Place orders with automatic concurrency-safe stock reservation.
- Prescription upload required for prescription-only items.
- Order tracking milestones: `Pending` ➔ `Pharmacy Review` ➔ `Confirmed` ➔ `Preparing` ➔ `Dispatched` ➔ `Delivered` (with reservation release on rejection/cancellation).

### 5. 👥 Dedicated Role-Based & Government Hierarchy Portals (`/roles` & `/login`)
- **National & State Government Command Centres** (`/gov/national`, `/gov/state`): Interactive SVG India state map & drilldown (`India -> State -> District -> Mandal -> Facility`), Andhra Pradesh pilot monitoring, review-gated syndromic signals, and CSV/Excel/PDF reports with strict PHI-redaction enforcement.
- **District, Mandal, PHC & ASHA Field Operations** (`/gov/district`, `/gov/phc`, `/gov/rural`, `/asha`): Geohash + capability intelligent PHC routing, non-blocking `108/112` urgency rules, tracked PHC alert escalation, mobile-first `360px` ASHA/ANM console with IndexedDB & SQLite offline sync.
- **Unified Alerts, Multilingual Feedback NLP & Grievances** (`/gov/grievances`, `/gov/monitoring`): Event-driven outbox/SSE health bar across all 28+ clinical/governance portals, English/Hindi/Telugu/code-mixed feedback NLP, 5-tier grievance escalation, and honest external government adapter registry (`NOT_CONFIGURED`/`SANDBOX_AVAILABLE`).
- **Central Platform Administrator** (`/admin`): Macro national telemetry, provider license verification (hospitals, doctors, pharmacies, labs, suppliers), audit logs, and dispute redressal.
- **Hospital Administrator** (`/hospital`): ICU & bed occupancy monitoring, department analytics, staff access control, and grievance management.
- **Doctor Portal** (`/doctor`): Daily schedule, OPD patient queue, digital prescription generator, and diagnostic test referral interface.
- **Hospital Staff & Triage** (`/staff/dashboard`): Outpatient intake desk, physical patient check-in, and emergency triage queue.
- **Patient Portal** (`/patient`): Health records, appointments, medicine marketplace, order tracking, family dependents, and diagnostic reports.
- **Pharmacist Portal** (`/pharmacy`): QR camera stock deduction, low-stock threshold alerts, transaction ledger, and wholesale procurement.
- **Diagnostic Lab Administrator** (`/laboratory`): Pathology test catalog, sample processing tracking, and report verification.
- **Diagnostic Lab Technician** (`/laboratory/samples`): Phlebotomy barcoding, centrifugation, and clinical report uploads.
- **Medical Supplier Hub** (`/supplier`): Wholesale catalog, purchase order approvals from licensed pharmacies, and dispatch tracking.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, Lucide React, Recharts |
| **Backend API** | Node.js, Express.js, TypeScript |
| **Database** | Google Cloud Firestore — Named DB (`FIREBASE_DATABASE_ID`) via Firebase Admin SDK + Atomic Transactions |
| **Authentication** | Firebase Authentication (Email/Password & Google Sign-In) + Session JWT & Role-Based Access Control (RBAC) |
| **AI & Search** | Multi-Provider Gateway (Google Gemini Primary + OpenAI, Anthropic Claude & Groq Fallbacks) + SearchApi.io Clinical Grounding |
| **Storage** | Private Firebase Cloud Storage (deny-by-default rules, authenticated streaming) |
| **Testing** | Node.js Test Runner (`node:test`, `node:assert`) with automated integration suite |

---

## 👥 Demo Accounts & Credentials

All demo accounts are pre-seeded in the database with password: **`Demo@1234`**

| Role | Email Address | Dashboard Route | Primary Focus |
|---|---|---|---|
| **Central Admin** | `admin@bharathealth.in` | `/admin` | Provider verification & security audit trail |
| **Hospital Admin** | `hospital@aiims-hyd.in` | `/hospital` | AIIMS Hyderabad ICU & department management |
| **Doctor** | `doctor@bharathealth.in` | `/doctor` | Dr. Swaminathan (Cardiology OPD queue) |
| **Hospital Staff** | `staff@aiims-hyd.in` | `/staff/dashboard` | Admission desk, patient physical check-in |
| **Patient** | `patient@bharathealth.in` | `/patient` | Charan Kumar (ABHA account, marketplace, reports) |
| **Pharmacist** | `pharmacy@bharathealth.in` | `/pharmacy` | Sanjeevani MedPlus QR scanner & sales ledger |
| **Lab Admin** | `laboratory@bharathealth.in` | `/laboratory` | Vijaya Bio-Diagnostics report uploads & approval |
| **Lab Technician** | `tech@bharathealth.in` | `/laboratory/samples` | Phlebotomy sample tracking & testing |
| **Medical Supplier**| `supplier@bharathealth.in` | `/supplier` | Bharat MedLogistics wholesale order approvals |

---

## 🚀 Getting Started

### Prerequisites
- Node.js (version 18+ recommended)
- npm or pnpm

### 1. Installation

```bash
# Clone the repository
git clone https://github.com/reddycharankumar513-dotcom/Bharat-HealthConnect.git
cd Bharat-HealthConnect

# Install frontend dependencies
npm install

# Install backend dependencies
cd server && npm install && cd ..
```

### 2. Firebase Firestore Setup & Seeding

The backend uses **Google Cloud Firestore** directly via the Firebase Admin SDK — no PostgreSQL or `DATABASE_URL` is required.

- For **Vercel / Production**: configure `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `FIREBASE_STORAGE_BUCKET`, `DATABASE_PROVIDER=FIREBASE_FIRESTORE`, and `VITE_FIREBASE_*` environment variables (see `.env.example`).
- For **Local Development**: point to a Firebase project, run the Firebase Emulator Suite (`firebase emulators:start --only firestore,auth,storage`), or run directly with the automatic in-memory store fallback when unconfigured locally.

```bash
# Modular idempotent Cloud Firestore / Emulator seeding commands:
npm run seed:all        # Standard full dataset (~50 patients, 10 hospitals, 40 doctors, 150 appts, 15 pharmacies, 10 labs, 10 suppliers, 150 invoices, 200 notifs)
npm run seed:demo       # Minimal fast demo dataset
npm run seed:validate   # Validate 15 cross-collection FK & bed-allocation integrity checks + update dashboardSummaries
npm run seed:status     # Inspect cached dashboardSummary counts
npm run seed            # Legacy baseline seed + unique ID backfill
```

### 3. One-Command Setup, Tests, Coverage & Docker (Phase-2)

```bash
# Build backend & frontend and verify prerequisites/env templates
npm run setup

# Run all 49 backend integration, Phase-2 clinical workflows, category scheduling & seeder tests
npm test

# Run frontend unit & HTTP E2E tests (Vitest: 7/7)
npm run test:unit

# Run Playwright browser + API E2E suite (360px, login, i18n, onboarding, RBAC, FHIR)
npm run test:e2e

# Generate backend line/branch/function coverage report (72.72% line coverage)
npm run test:coverage

# Run 30-request-per-endpoint HTTP API latency benchmark (writes PERFORMANCE_REPORT.md)
npm run test:performance

# Run curated 30-question clinical RAG + red-flag evaluation (writes AI_EVALUATION.csv)
npm --prefix server run eval30

# Optional Docker multi-service launch (+ optional HAPI FHIR R4 container)
docker compose up --build
# With local HAPI FHIR server:
docker compose --profile fhir up --build
```

**Phase-2 Engineering Deliverables:**  
[ARCHITECTURE.md](ARCHITECTURE.md) | [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) | [DATABASE_RELATIONSHIPS.md](DATABASE_RELATIONSHIPS.md) | [SEED_DATA_REPORT.md](SEED_DATA_REPORT.md) | [SEED_VALIDATION_REPORT.md](SEED_VALIDATION_REPORT.md) | [MODULE_INTEGRATION_REPORT.md](MODULE_INTEGRATION_REPORT.md) | [DEMO_ACCOUNTS_GUIDE.md](DEMO_ACCOUNTS_GUIDE.md) | [API_DOCUMENTATION.md](API_DOCUMENTATION.md) | [FHIR_INTEGRATION.md](FHIR_INTEGRATION.md) | [RAG_ARCHITECTURE.md](RAG_ARCHITECTURE.md) | [AI_EVALUATION_REPORT.md](AI_EVALUATION_REPORT.md) | [MODEL_TRAINING_REPORT.md](MODEL_TRAINING_REPORT.md) | [OFFLINE_ARCHITECTURE.md](OFFLINE_ARCHITECTURE.md) | [SECURITY_AUDIT.md](SECURITY_AUDIT.md) | [PERFORMANCE_REPORT.md](PERFORMANCE_REPORT.md) | [TEST_RESULTS.md](TEST_RESULTS.md) | [TEST_COVERAGE_REPORT.md](TEST_COVERAGE_REPORT.md) | [ACCESSIBILITY_REPORT.md](ACCESSIBILITY_REPORT.md) | [DEMO_GUIDE.md](DEMO_GUIDE.md) | [DEMO_SCRIPT_3MIN.md](DEMO_SCRIPT_3MIN.md) | [PHASE2_AUDIT.md](PHASE2_AUDIT.md) | [PHASE2_TRACKER.md](PHASE2_TRACKER.md) | [REQUIREMENT_TRACEABILITY_MATRIX.md](REQUIREMENT_TRACEABILITY_MATRIX.md) | [TEAM_CONTRIBUTIONS.md](TEAM_CONTRIBUTIONS.md)

### 4. Start the Application

Open two terminal tabs:

**Terminal 1 — Backend API Server:**
```bash
npm run server
# Runs Express API at http://localhost:5000
```

**Terminal 2 — Frontend Application:**
```bash
npm run dev
# Runs Vite React app at http://localhost:5173
```

**Terminal 3 — Optional Python FastAPI ML & Medical Vision Service:**
```bash
cd ml-service
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
# Exposes image quality gates & statistical operational forecasting at http://localhost:8000
```

See [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md) for the complete 28-dashboard rollout matrix, Firebase security rules (`firestore.rules` & `storage.rules`), offline billing policy, and integration credential states.

### Phase-2 Verification & Engineering Documentation
- [FINAL_PHASE2_VERIFICATION.md](FINAL_PHASE2_VERIFICATION.md) — Official requirement traceability, observed pass/fail matrix & remaining blockers
- [ONE_PAGE_ARCHITECTURE.md](ONE_PAGE_ARCHITECTURE.md) — System architecture Mermaid diagram & security guarantees
- [TEST_RESULTS.md](TEST_RESULTS.md), [TEST_COVERAGE_REPORT.md](TEST_COVERAGE_REPORT.md) & [PERFORMANCE_REPORT.md](PERFORMANCE_REPORT.md) — Automated suites (`49/49` backend, `7/7` Vitest, Playwright multi-viewport E2E), `72.72%` backend line coverage & latency benchmarks
- [FHIR_INTEGRATION.md](FHIR_INTEGRATION.md) — HL7 FHIR R4 resource mapping (`Patient`, `Encounter`, `Observation`, `MedicationRequest`, `DiagnosticReport`, `Practitioner`, `Organization`, `Consent`, `Provenance`), Patient Export/Doctor Import UI, Consent Request workflow & live `hapi.fhir.org/baseR4` `$validate` verification
- [SECURITY_AUDIT.md](SECURITY_AUDIT.md) — RBAC isolation, Zod input validation (`validate.ts`), per-domain HTTP `429` rate limiters, CORS allowlist, redacted audit log CSV export & Firestore/Storage rules
- [ACCESSIBILITY_REPORT.md](ACCESSIBILITY_REPORT.md) — Multilingual (`en-IN`/`hi-IN`/`te-IN`), `ClinicalVoiceBar` TTS controls, Simplified Rural Mode, `360px–768px` zero-overflow Playwright checks & Lighthouse `95–96 / 100` accessibility scores
- [AI_EVALUATION_REPORT.md](AI_EVALUATION_REPORT.md), [FACULTY_REVIEW_REPORT.md](FACULTY_REVIEW_REPORT.md) & [DEMO_SCRIPT_3MIN.md](DEMO_SCRIPT_3MIN.md) — 30-question orchestrator eval (`PENDING_FACULTY_REVIEW`) & 3-minute evaluation walkthrough

---

## 📁 Project Architecture

```text
├── public/                     # Static assets & icons
├── src/                        # React Frontend
│   ├── components/
│   │   ├── common/             # Navbar, Sidebar, Modal, Badges, ProtectedRoute, LanguageSelector
│   │   ├── pharmacy/           # QRScannerModal, QRCodeModal
│   │   ├── laboratory/         # UploadReportModal, CorrectReportModal
│   │   └── patient/            # AppointmentBookingModal, AIAssistantModal
│   ├── context/                # AppContext (Auth state, persistent store, and toasts)
│   ├── pages/
│   │   ├── auth/               # LoginPage, RegisterPage, ForgotPasswordPage
│   │   ├── patient/            # Dashboard, Appointments, Reports, Marketplace, Orders, Profile
│   │   ├── doctor/             # Dashboard, Appointments, Availability
│   │   ├── hospital/           # AdminDashboard, Departments, Staff, Complaints
│   │   ├── staff/              # HospitalStaffDashboard (Admission desk & queue)
│   │   ├── pharmacy/           # Dashboard, Inventory (QR action), TransactionLedger, Orders
│   │   ├── laboratory/         # Dashboard (Upload report action), Catalog, SampleTracking
│   │   ├── supplier/           # SupplierDashboard (Wholesale purchase requests)
│   │   └── admin/              # CentralAdminDashboard, Verifications, AuditLogs, Disputes
│   ├── services/               # api.ts (Fetch wrapper with Bearer token authentication)
│   ├── types/                  # TypeScript interfaces across all 9 roles and healthcare entities
│   ├── App.tsx                 # Route declarations & portal layout scaffolding
│   └── main.tsx                # Application entry point
├── server/                     # Node.js + Express Backend
│   ├── src/
│   │   ├── routes/             # auth, pharmacy, marketplace, lab, admin, supplier, emergency, bed, ai routes
│   │   ├── services/           # firebaseAdmin, firebaseEmergency, emergencyDispatch, privateStorage
│   │   ├── middleware/         # Firebase ID token & JWT authentication + RBAC
│   │   ├── tests/              # integration.test.ts (36-test clinical & Firestore suite)
│   │   ├── firestoreSchemaMeta.ts # 131 Firestore collection & relation definitions
│   │   ├── db.ts               # Pure Cloud Firestore Repository & Transaction Engine
│   │   ├── seedFirestore.ts    # Idempotent Cloud Firestore demo data seeder
│   │   └── index.ts            # Express server entry point
│   ├── .env.example            # Backend Firebase environment template
│   └── package.json            # Backend dependencies
├── firebase.json               # Firebase Emulator & rules configuration
├── firestore.rules             # Deny-by-default Cloud Firestore Security Rules
├── firestore.indexes.json      # Composite indexes for Firestore queries
├── storage.rules               # Private Firebase Cloud Storage Security Rules
└── README.md
```

---

## 🔒 Security & Privacy Architecture

- **Least-Privilege Authorization**: Server-side RBAC enforces permissions on every endpoint.
- **Secure File Storage**: Diagnostic reports are stored with randomized UUID keys and accessed only through authenticated streaming endpoints with patient consent checks.
- **Concurrency-Safe Stock Updates**: All pharmacy sales, stock reservations, bed allocations, and emergency ambulance assignments execute inside atomic Firestore transactions (`db.$transaction` / `firestore.runTransaction`).
- **Audit Logging**: Every authentication event, QR sale, report upload/download, and provider verification is recorded in the immutable `AuditLog` ledger.

---

## 📄 License

This project is licensed under the MIT License.
