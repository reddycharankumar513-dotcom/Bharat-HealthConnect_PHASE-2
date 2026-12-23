# Bharat HealthConnect — Real-Time Event-Driven Monitoring Architecture

Implemented across [`server/src/services/governmentEventService.ts`](file:///d:/Projects/health%20care/server/src/services/governmentEventService.ts), [`server/src/routes/alertsFeedbackGrievances.routes.ts`](file:///d:/Projects/health%20care/server/src/routes/alertsFeedbackGrievances.routes.ts), and [`src/components/common/ModuleOperationalStrip.tsx`](file:///d:/Projects/health%20care/src/components/common/ModuleOperationalStrip.tsx).

## 1. Event-Driven Pipeline (Replacing Unbounded Polling)

1. **Operational Trigger:** Clinical/operational mutations (rural requests, alerts, feedback, grievances, bookings, stock updates) invoke `emitOperationalEvent()` with a deterministic `idempotencyKey`.
2. **Transactional Outbox & Deduplication:** Events persist in `operationalEvents` & `eventOutbox` idempotently; duplicate retries do not multiply dashboard counts or alert noise.
3. **Scoped Materialized Summaries:** Instead of scanning every hospital/patient document on every dashboard load, updates refresh scoped summaries in `moduleHealthStatus`, `facilityMetrics`, `stateMetrics`, and `nationalMetrics`.
4. **Scoped SSE Broadcast:** Clients connect cleanly to `/api/v1/monitoring/stream?channel=module:<MODULE>` for lightweight push notifications without triggering continuous Firestore reads inside polling intervals.

## 2. Explicit Data Freshness States

| State | Rule | Meaning |
| :--- | :--- | :--- |
| `LIVE` | Last sync/event `<= 2 minutes` | Active stream / freshly computed operational telemetry |
| `RECENTLY_UPDATED` | Last sync/event `2–15 minutes` | Warm cached or recently synchronized metrics |
| `DELAYED` | Last sync/event `> 15 minutes` | Explicitly discloses latency; never masks stale telemetry as live |
| `OFFLINE` | Browser `navigator.onLine === false` | Local cached/IndexedDB mode; server mutations queued with `PENDING_SYNC` |
| `UNAVAILABLE` | Upstream `HTTP 503` / Quota Exhausted | Explicit `DATABASE_QUOTA_EXCEEDED` safe-retry recovery state |
