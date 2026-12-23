# Bharat HealthConnect — Security, Privacy & Data Governance Report

## 1. Jurisdictional & PHI Access Boundaries
- **Attribute-Based Jurisdiction Enforcement (`hasJurisdictionAccess`):** Restricts `STATE_HEALTH_ADMIN`, `DISTRICT_MHO`, `MANDAL_HEALTH_OFFICER`, and `PHC_MEDICAL_OFFICER` strictly to their authorized `scopeState` / `scopeDistrict` / `scopeMandal` / `scopeFacilityId`. Out-of-jurisdiction calls return `HTTP 403` and log `JURISDICTION_DENIED`.
- **Zero Bulk Government PHI Exposure:** National, State, District, Auditor, Grievance, and Public Health roles are strictly **blocked (`HTTP 403`)** from `/api/v1/patients/:id/records`. Individual clinical charts are viewable solely by the patient or an explicitly treating clinician holding an active ABHA consent (`findActiveConsentBetween`).
- **Minimum Necessary Community Data:** `ASHA_WORKER` / `ANM_WORKER` workspaces log minimal visit categories & outreach notes without exposing longitudinal specialist records or hospital financials.
- **Feedback & Alert Redaction:** Anonymous feedback strips `submittedByUserId`, notifications truncate clinical details, and rankings are suppressed when sample size `< 3`.

## 2. Regulatory Alignment Note (DPDP & Healthcare Governance)
While technical controls align with Digital Personal Data Protection (DPDP) data-minimization, purpose-limitation, consent, and auditability principles, legal and regulatory certification for production patient deployment requires formal institutional DPO, legal, security, and clinical governance sign-off.
