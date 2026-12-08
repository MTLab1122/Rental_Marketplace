# Short-Stay Policy, Reasons & Duration Validation

## 1. Valid Stay Reasons

Only verified, policy-compliant Peshawar stay reasons are permitted:

1. `HOSPITAL_MEDICAL_CARE` — Hospital treatment or medical care
2. `MEDICAL_APPOINTMENT` — Medical test or appointment
3. `ACADEMIC_EVENT` — University, college, or school event
4. `EXAM_OR_TEST` — Exam or test
5. `WEDDING_FAMILY_EVENT` — Wedding or family event
6. `BUSINESS_OFFICIAL_VISIT` — Business work or official visit
7. `JOB_INTERVIEW` — Job interview
8. `CONFERENCE_TRAINING` — Conference, seminar, or training
9. `TOURISM_FAMILY_VISIT` — Tourism or family visit
10. `OTHER_VALID_REASON` — Other valid reason (requires concrete `customReasonExplanation`, 10–300 characters; blank, abusive, URL-spam, or non-explanatory strings are rejected server- and client-side).

## 2. Supported Durations & Date Rules

- Presets: `ONE_DAY` (1 night), `TWO_DAYS` (2 nights), `THREE_DAYS` (3 nights), `ONE_WEEK` (7 nights), `TWO_WEEKS` (14 nights), `ONE_MONTH` (30 nights), `CUSTOM`.
- Validation invariants:
  - `startDate` must be today (`Asia/Karachi`) or later.
  - `endDate` must be strictly after `startDate`.
  - `nights` = exact calendar difference in days between `startDate` and `endDate` (`1 <= nights <= 90`).
  - Zero-night, negative, or >90-night short stays are rejected with specific human-readable messages (e.g., `"Your end date must be after your start date."`).
- **Admin Governance**: Admins can view anonymized short-stay reason/duration distributions and activate/deactivate/update stay reasons and duration presets via `/api/v1/admin/onboarding/taxonomy`.
