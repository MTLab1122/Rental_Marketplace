# Personalized Onboarding & Discovery API Contract (`/api/v1`)

## 1. Onboarding & Preference Endpoints

- `GET /api/v1/onboarding/config` — Public active taxonomy (stay reasons, duration presets, localities, property types, amenities, consent copy).
- `GET /api/v1/onboarding/session` — Reads current onboarding state for HTTP-only `onboarding_sid` cookie or authenticated user.
- `POST /api/v1/onboarding/intent` — Persists Step 1 (`LANDLORD` | `RENTER`), Step 2 (`STUDENT` | `FAMILY` | `JOB_HOLDER` | `SHORT_STAY`), Step 3 (`genderPreference`), Step 4 (`shortStayReason` + `customReasonExplanation`), Step 5 (`stayDurationPreset`, `startDate`, `endDate`, `nights`); sets HTTP-only `onboarding_sid`.
- `PUT /api/v1/onboarding/preferences` — Requires explicit `consentGranted: true` when optional preferences are provided; validates all category fields server-side; logs `PREFERENCE_CREATED` / `PREFERENCE_UPDATED` and appends `PreferenceHistory`.
- `DELETE /api/v1/onboarding/preferences` — Resets/deletes preference profile, clears optional fields, logs `PREFERENCE_DELETED`.
- `GET /api/v1/onboarding/preferences/export` — Exports user's preference record, consent record, and preference history as structured JSON.
- `GET /api/v1/onboarding/preferences/history` — Returns preference audit/change history for the current session or user.
- `POST /api/v1/onboarding/consent` — Grants or withdraws `UserConsent` (`PERSONALIZATION_PREFERENCES`), logging `CONSENT_GRANTED` / `CONSENT_WITHDRAWN`.
- `GET /api/v1/onboarding/recommendations` — Returns transparent, strictly segregated recommendations with `reasons: string[]` and `matchedFactors` (no fake scores/percentages, no raw coordinates).
- `POST /api/v1/privacy/deletion-requests` — Persists real `DataDeletionRequest` records (replacing client stub).

## 2. Updated Discovery & Admin Endpoints

- `GET /api/v1/properties` — Enforces `tenantType`, `genderPreference`, `supportsShortStay`, `stayReason`, `stayNights`, `startDate`/`endDate`, `guestCount`, `requiresAccessibility`, `requiresParking`, `petPolicy`, `verifiedLandlordsOnly`, and omits raw exact coordinates from public list DTOs.
- `GET /api/v1/admin/onboarding/analytics` — Anonymized aggregate distribution counts (categories, stay purposes, durations, short-stay reasons, gender preferences, locality/budget/property-type/amenity/accessibility demand, recommendation & search CTR). Zero PII.
- `GET/PATCH /api/v1/admin/onboarding/taxonomy` — Admin management of stay reasons and stay durations alongside existing `/admin/localities` and `/admin/properties`.
