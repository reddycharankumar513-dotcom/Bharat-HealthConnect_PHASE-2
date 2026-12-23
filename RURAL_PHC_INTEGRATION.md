# Bharat HealthConnect — Rural Healthcare & Intelligent PHC Alert Integration

Implemented in [`server/src/services/ruralPhcEngine.ts`](file:///d:/Projects/health%20care/server/src/services/ruralPhcEngine.ts), [`server/src/routes/rural.routes.ts`](file:///d:/Projects/health%20care/server/src/routes/rural.routes.ts), and [`src/pages/government/RuralPhcPortalPage.tsx`](file:///d:/Projects/health%20care/src/pages/government/RuralPhcPortalPage.tsx).

## 1. Intelligent PHC Selection Engine

`findBestRuralFacilities()` never routes citizens solely by shortest straight-line distance. Instead, each verified facility is scored transparently with explicit `selectionReasons`:
- **Service Capability Match (`+30` / `-18`)**: Matches requested domain (`FEVER_TRIAGE`, `MATERNAL`, `GENERAL_OPD`, `PEDIATRIC`, `IMMUNIZATION`, `SNAKEBITE_EMERGENCY`, etc.).
- **Operating Hours & 24x7 Readiness (`+18` / `-25`)**: Deprioritizes offline or closed centers.
- **Urgency & Stabilization Fit (`+22`)**: Directs emergency cases toward CHCs / 24x7 PHCs / District Hospitals with ER stabilization.
- **Staffing & Jurisdiction (`+10` + `+10`)**: Checks active MO/staff indicators and mandal/district jurisdiction match.
- **Spatial Indexing**: Encodes 7-char Base32 geohash (`encodeGeohash`), computes Haversine km, and falls back gracefully to manual **State → District → Mandal → Village** selection when GPS is unavailable.

## 2. Emergency Non-Delay Guardrail & Lifecycle

- Deterministic regex detection (`en`, `hi`, `te`) for chest pain, breathing distress, unconsciousness, snakebite, bleeding, seizures, and obstetric emergencies immediately displays **108 / 112** direct call actions before waiting for any PHC acknowledgement.
- Complete status lifecycle supported via API & District/PHC Command: `REQUEST_CREATED`, `FACILITY_IDENTIFIED`, `ALERT_QUEUED`, `ALERT_SENT`, `ACKNOWLEDGED`, `ASSIGNED`, `ASSISTANCE_IN_PROGRESS`, `REFERRED`, `ESCALATED`, `COMPLETED`, `CANCELLED`, `DELIVERY_FAILED`, `UNRESOLVED`.
- Tracked `phcAlerts` and `phcAcknowledgements` store honest delivery channel proofs (SMS/FCM channels marked `NOT_CONFIGURED` unless gateway credentials are set).
