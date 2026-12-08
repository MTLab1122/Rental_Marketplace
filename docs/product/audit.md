# Onboarding, Personalization & Short-Stay Audit Log & Rate-Limit Specification

## 1. Audited Events

Every sensitive personalization, discovery, and transaction lifecycle transition writes an immutable `AuditLog` record:

1. `PREFERENCE_CREATED`
2. `PREFERENCE_UPDATED`
3. `PREFERENCE_DELETED`
4. `STAY_PURPOSE_SELECTED`
5. `STAY_DURATION_SELECTED`
6. `GENDER_PREFERENCE_SELECTED`
7. `SHORT_STAY_REASON_SELECTED`
8. `CONSENT_GRANTED` / `CONSENT_WITHDRAWN`
9. `PREFERENCE_EXPORTED`
10. `SAVED_SEARCH_CREATED` / `SAVED_SEARCH_DELETED`
11. `ALERT_CREATED` / `ALERT_DELETED`
12. `RECOMMENDATION_VIEWED`
13. `PROPERTY_VIEWED`
14. `INQUIRY_SUBMITTED`
15. `BOOKING_REQUESTED`
16. `PAYMENT_ATTEMPTED`

## 2. PII Redaction in Logs

`maskSensitiveData` (`apps/api/src/common/security/sanitization.ts`) redacts keys and patterns for `password`, `token`, `secret`, `authorization`, `cookie`, `cnic`, `phone`, `email`, `address`, `street`, `card`, `iban`, and `accountNumber` before persistence so plain-text PII never enters `AuditLog`.

## 3. Rate Limits (`RateLimiterService`)

- Onboarding submissions: `20 / 15 min` per actor/IP
- Preference updates/deletes: `30 / 15 min`
- Consent updates/withdrawals: `20 / 15 min`
- Search & recommendations: `60 / 1 min`
- Saved searches & alerts: `20 / 15 min`
- Inquiry & short-stay booking requests: `10 / 15 min`
