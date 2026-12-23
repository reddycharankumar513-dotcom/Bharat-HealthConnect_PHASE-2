# Bharat HealthConnect — Andhra Pradesh Pilot Implementation Plan

**Selected Pilot State:** Andhra Pradesh (`AP`)  
**Selected Pilot District:** Guntur (`dist-ap-guntur`)  
**Mandals Covered:** Mangalagiri, Tenali, Tadepalle, Pedakakani  
**Facilities:** `PHC Chinakakani`, `PHC Nidamarru`, `PHC Pedakakani`, `AAM Undavalli`, `CHC Mangalagiri`, `CHC Tenali`, `GGH Guntur` (all explicitly marked synthetic pilot records).

## Pilot End-to-End Verification Flow
1. Citizen / ASHA submits rural assistance request (`/gov/rural` or `/asha` offline-queued -> auto-synced).
2. Deterministic triage engine checks urgent symptoms & displays immediate `108/112` call links without waiting.
3. Intelligent PHC engine scores participating PHCs (`capability`, `hours`, `freshness`, `jurisdiction`, `geohash`).
4. PHC receives tracked alert (`/api/v1/rural/requests/:id/acknowledge`) & assigns ASHA/MO or refers to CHC/GGH.
5. District authority monitors pending PHCs, ICU pressure, and shortages at `/gov/district`.
6. Patient submits module-wise multilingual feedback -> NLP classifies language (`te`/`en`/`hi`/`te-en`) -> officer reviews & overrides if needed.
7. Grievance escalation (`DEPARTMENT -> FACILITY -> DISTRICT -> STATE -> NATIONAL`) tracks corrective action & citizen notification.
8. State (`/gov/state`) & National (`/gov/national`) dashboards reflect aggregated metrics without accessing individual PHI.

*(Baseline alert acknowledgement, resolution time, satisfaction sample size, and Firestore read counts are instrumented cleanly before claiming operational improvements.)*
