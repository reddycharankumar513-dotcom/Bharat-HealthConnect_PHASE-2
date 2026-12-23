# Bharat HealthConnect — Government & External Integration Status

Exposed live at `GET /api/v1/monitoring/integrations` and rendered in [`GovMonitoringAndIntegrationsPage.tsx`](file:///d:/Projects/health%20care/src/pages/government/GovMonitoringAndIntegrationsPage.tsx).

| Integration Adapter | Current Status | Notes |
| :--- | :--- | :--- |
| **HL7 FHIR R4 & HAPI R4 Validator** | `SANDBOX_AVAILABLE` | Real FHIR R4 `Bundle` generation & validation against `https://hapi.fhir.org/baseR4` using synthetic data only. |
| **ABDM / ABHA Gateway** | `NOT_CONFIGURED` | Ready adapter; requires official ABDM `ABDM_CLIENT_ID` & `ABDM_CLIENT_SECRET` sandbox credentials. |
| **Healthcare Facility Registry (HFR)** | `NOT_CONFIGURED` | Schema-aligned to HFR facility fields; backed by synthetic demo facility registry (`VERIFIED_SYNTHETIC_DEMO`). |
| **Healthcare Professionals Registry (HPR)** | `NOT_CONFIGURED` | Awaits authorized NMC/HPR API verification credentials. |
| **eSanjeevani National Telemedicine** | `AUTHORIZATION_PENDING` | Internal telemedicine operational; external federation requires MoHFW approval. |
| **HMIS & IHIP Exports** | `NOT_CONFIGURED` | Generates de-identified CSV/Excel/PDF institutional summary exports locally. |
| **State 108 / 112 EMS Dispatch** | `NOT_CONFIGURED` | Simulated local ambulance fleet for demo; live emergencies call 108/112 via mobile dialer. |
| **Firebase Cloud Messaging (FCM)** | `SANDBOX_AVAILABLE` | In-app SSE + database delivery proofs active; mobile push tokens awaited per device. |

*(No external government integration or ABDM certification is falsely claimed without authorized credentials and live verification.)*
