# Bharat HealthConnect — Public Health Intelligence & Predictive Analytics

Implemented in [`server/src/routes/government.routes.ts`](file:///d:/Projects/health%20care/server/src/routes/government.routes.ts) (`/api/v1/government/forecasting`, `/api/v1/government/public-health/signals`) and [`server/src/routes/operations.routes.ts`](file:///d:/Projects/health%20care/server/src/routes/operations.routes.ts) (`/api/operations/analytics/predictive`).

## 1. Chronological Forecasting & Decision-Support Constraints
- Tracks OPD demand, bed occupancy, ICU pressure, medicine low-stock risks, diagnostic turnaround, ambulance demand, and vaccination schedules.
- Uses chronological evaluation framing (`70% train / 15% val / 15% holdout`) with explicit uncertainty bounds (`opdLower95` .. `opdUpper95`), error disclosures (`MAE`, `RMSE`), and clear notices when synthetic baseline augmentation applies.
- Models act **strictly as decision support**: forecasts never automatically deny patient care or reallocate emergency infrastructure without human officer review.

## 2. Review-Gated Syndromic Signals
- Statistical syndromic counts (`ACUTE_FEBRILE_ILLNESS`, `UPPER_RESPIRATORY_ILI`) compute rolling baseline z-scores with `SIGNAL_PENDING_PUBLIC_HEALTH_REVIEW` status.
- Authorized `PUBLIC_HEALTH_OFFICER` / `DISTRICT_MHO` personnel explicitly confirm investigation (`POST /api/v1/government/public-health/signals/:id/review`)—automated trends are never presented as confirmed disease outbreaks.
