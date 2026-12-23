# Bharat HealthConnect — Government Grievance Redressal Architecture

Implemented in [`server/src/routes/alertsFeedbackGrievances.routes.ts`](file:///d:/Projects/health%20care/server/src/routes/alertsFeedbackGrievances.routes.ts) (`/api/v1/grievances`) and [`src/pages/government/GovGrievancesAndFeedbackPage.tsx`](file:///d:/Projects/health%20care/src/pages/government/GovGrievancesAndFeedbackPage.tsx).

## 1. Grievance Status Lifecycle & 5-Tier Hierarchy
- **Lifecycle:** `SUBMITTED` → `ACKNOWLEDGED` → `ASSIGNED` → `UNDER_REVIEW` → `ACTION_IN_PROGRESS` → `RESOLVED` → `CLOSED` (with full `ESCALATED` and `REOPENED` transition endpoints).
- **Escalation Ladder:** `DEPARTMENT` → `FACILITY` → `DISTRICT` → `STATE` → `NATIONAL`.
- **Audit & Accountability:** Every grievance assigns an SLA deadline (`48h` default), logs `grievanceEscalations`, records verified `correctiveActions`, sends notification updates upon resolution, and allows citizens to reopen/appeal (`POST /api/v1/grievances/:id/reopen`).
