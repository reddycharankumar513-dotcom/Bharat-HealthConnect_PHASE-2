# Bharat HealthConnect — Firestore Optimization & Quota Resilience Report

Implemented in [`server/src/db.ts`](file:///d:/Projects/health%20care/server/src/db.ts), [`server/src/services/governmentEventService.ts`](file:///d:/Projects/health%20care/server/src/services/governmentEventService.ts), and [`server/src/index.ts`](file:///d:/Projects/health%20care/server/src/index.ts).

## 1. Event-Driven Aggregation Strategy
- **Eliminated Unbounded Dashboard Polling:** Dashboards subscribe to scoped SSE channels (`/api/v1/monitoring/stream`) and read pre-computed `nationalMetrics`, `stateMetrics`, `districtMetrics`, `mandalMetrics`, `facilityMetrics`, and `moduleHealthStatus`.
- **Bounded Reads & Request Deduplication:** AsyncLocalStorage request-scoped read cache, in-flight query deduplication, cursor/limit bounds (`take`), and 30s TTL caching on static facility/category/metric catalogs (`STATIC_CATALOG_COLLECTIONS`).
- **Explicit Quota Failure Handling:** Any `RESOURCE_EXHAUSTED` / HTTP 429 upstream error surfaces `FirestoreQuotaError` (`HTTP 503`, code `DATABASE_QUOTA_EXCEEDED`, `Retry-After: 60`) without silently replacing production patient data with an in-memory mock.
- **Instrumentation:** Every response carries `X-Firestore-Reads`, `X-Firestore-Cache-Hits`, and `X-Firestore-Queries`, summarized at `/api/v1/monitoring/database`.
