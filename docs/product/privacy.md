# Privacy, Consent & Data Governance Policy

## 1. Principles

- **Explicit Consent Before Optional Preferences**:
  Approved copy displayed prior to collecting optional preferences:
  > `"We use your preferences to show relevant rental options. You can update or delete your preferences at any time."`
- **Data Minimization**: Never collect religion, ethnicity, caste, political affiliation, health records, medical diagnoses, or marital status. Gender accommodation preference is collected **only** for `JOB_HOLDER` (and optional preference matching where gender-segregated accommodation exists), includes `"Prefer not to say"`, and is never inferred from name, photo, email, or phone.
- **Zero Client-Side Storage of Private Preferences**: Onboarding preferences and PII are persisted server-side via HTTP-only `onboarding_sid` / authenticated session endpoints—never written to `localStorage` or `sessionStorage`.
- **Coordinate Privacy**: Public property list/recommendation APIs expose locality metadata only and omit exact raw property coordinates unless explicitly authorized.
- **Retention & User Rights**:
  - Preferences include an explicit retention TTL (`180 days` for authenticated preferences unless updated, `7 days` for anonymous onboarding sessions).
  - Users can view preference history, update preferences, reset preferences, withdraw consent, export their preference data (JSON), and permanently delete preference data via `/api/v1/onboarding/preferences` and `/api/v1/onboarding/consent`.
