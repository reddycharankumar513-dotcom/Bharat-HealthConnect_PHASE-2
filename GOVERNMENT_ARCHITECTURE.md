# Bharat HealthConnect — Government Healthcare Ecosystem Architecture

**Tagline:** One Nation. One Connected Healthcare Ecosystem.  
**Target Pilot State:** Andhra Pradesh (Guntur District Pilot + Reusable State Schema)  
**Long-Term Architecture:** India-Wide Federated Healthcare Governance Platform  

---

## 1. Hierarchical Administration Model (9 Tiers)

```
India (National Healthcare Command Centre)  [/gov/national]
  └── State Directorate (e.g., Andhra Pradesh Pilot)  [/gov/state]
        └── District Authority / DMHO (e.g., Guntur Pilot)  [/gov/district]
              └── Mandal / Block Administration (e.g., Mangalagiri, Tenali, Tadepalle, Pedakakani)
                    └── PHC / CHC / Ayushman Arogya Mandir  [/gov/phc]
                          └── Hospital Administration & Wards  [/hospital]
                                └── Clinical Department & Care Units  [/doctor, /nursing, /pharmacy, /laboratory]
                                      └── Field & Outreach Workers  [/asha]
                                            └── Citizens & Patients  [/patient, /gov/rural]
```

## 2. Core Architectural Principles Preserved

1. **Non-Destructive Incremental Upgrade:** All existing **28 operational/clinical dashboards**, R1–R5 & NFR workflows, Firestore transaction services, HL7 FHIR R4 interoperability, Web Speech + i18next localization, and clinical guardrails remain intact.
2. **Strict PHI Privacy & Consent Boundary:** National, State, District, and Mandal command centres operate strictly on materialized, PHI-redacted operational summaries. Government administrative roles receive `HTTP 403` when requesting individual clinical records (`/api/v1/patients/:id/records`) without active treating consent.
3. **Event-Driven Quota Protection:** Rather than polling all collections across dashboards, operational actions write transactional `operationalEvents` + `eventOutbox` records, update `moduleHealthStatus`, recompute materialized aggregates (`facilityMetrics`, `districtMetrics`, `stateMetrics`, `nationalMetrics`), and push delta events over SSE (`/api/v1/monitoring/stream`).
4. **Honest External Integration & Clinical Gating:** External government registries (`ABDM_ABHA`, `HFR_REGISTRY`, `HPR_REGISTRY`, `ESANJEEVANI`, `HMIS_IHIP`, `EMS_108_112`, `FCM_NOTIFICATIONS`) report real environment configuration state (`NOT_CONFIGURED`, `SANDBOX_AVAILABLE`, `AUTHORIZATION_PENDING`, `CONNECTED`) and never simulate third-party certifications.
