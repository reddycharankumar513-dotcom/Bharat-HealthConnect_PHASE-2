# Bharat HealthConnect — Module-Wise Feedback & Multilingual NLP Guide

Implemented in [`server/src/services/feedbackNlpService.ts`](file:///d:/Projects/health%20care/server/src/services/feedbackNlpService.ts) and [`src/components/common/ModuleOperationalStrip.tsx`](file:///d:/Projects/health%20care/src/components/common/ModuleOperationalStrip.tsx).

## 1. Per-Module Interaction-Linked Templates
- Accessible across all 28+ modules via the persistent **Module Feedback** bar (`/api/v1/feedback/templates/:moduleId` & `POST /api/v1/feedback`).
- Dedicated localized (`en`, `hi`, `te`) question schemas for `DOCTOR`, `HOSPITAL`, `PHC`, `PHARMACY`, `LABORATORY`, `AMBULANCE`, `AI_ASSISTANT`, and fallback templates for every operational module.
- Supports 1–5 star ratings, structured answers, optional anonymity (`isAnonymous`), and interaction reference tracking (`interactionRef`).

## 2. Multilingual NLP & Ethical Safeguards
`analyzeMultilingualFeedback()` classifies comments across:
- **Languages:** English (`en`), Hindi Devanagari (`hi`), Telugu (`te`), code-mixed Telugu-English (`te-en`), and code-mixed Hindi-English (`hi-en`).
- **Outputs:** Sentiment (`POSITIVE`, `NEUTRAL`, `NEGATIVE`, `URGENT`), sentiment score (`-1.0..+1.0`), complaint category (`WAIT_TIME_DELAY`, `MEDICINE_SHORTAGE`, `CLEANLINESS_INFRASTRUCTURE`, `STAFF_AVAILABILITY`, `SAFETY_ESCALATION`), topic extraction, and recommended department action.
- **Fairness Safeguards:**
  - Low sample sizes (`< 3` responses) trigger `rankingSuppressedDueToLowSample: true` to prevent skewed comparisons.
  - Officers can inspect and override every AI classification (`PATCH /api/v1/feedback/analysis/:analysisId/review`).
  - AI sentiment analysis never automatically penalizes or ranks individual healthcare staff.
  - Positive feedback is never required to access any clinical service, and identifiable feedback is excluded from public listings.
