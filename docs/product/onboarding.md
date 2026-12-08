# Personalized Rental Discovery & Stay-Purpose Onboarding Specification

## 1. Product Flow

1. **Step 1 — Welcome (`/onboarding/welcome` & `/`)**:
   - Headline: `Find the right place for your stay in Peshawar`
   - Supporting copy: `Choose whether you are listing a property or looking for student, family, professional, or short-stay accommodation.`
   - Primary CTA: `I am looking for a place to stay` -> `/onboarding/renter`
   - Secondary CTA: `I am a landlord` -> routes to landlord onboarding / `/for-landlords` or `/landlord`
   - **Rule**: Zero property listings are displayed before primary intent selection.
2. **Step 2 — Renter Category (`/onboarding/renter`)**:
   - `STUDENT` -> `/onboarding/student`
   - `FAMILY` -> `/onboarding/family`
   - `JOB_HOLDER` -> `/onboarding/professional`
   - `SHORT_STAY` -> `/onboarding/short-stay`
3. **Step 3 — Job Holder Accommodation Preference (`/onboarding/professional`)**:
   - Prompt: `Which accommodation type do you need?`
   - Choices: `MALE_ONLY`, `FEMALE_ONLY`, `MIXED`, `PREFER_NOT_TO_SAY`
   - Never inferred from name, photo, email, or phone.
4. **Step 4 — Short-Stay Reason (`/onboarding/short-stay/reason`)**:
   - Prompt: `What is the reason for your stay in Peshawar?`
   - 10 canonical reasons (`HOSPITAL_MEDICAL_CARE`, `MEDICAL_APPOINTMENT`, `ACADEMIC_EVENT`, `EXAM_OR_TEST`, `WEDDING_FAMILY_EVENT`, `BUSINESS_OFFICIAL_VISIT`, `JOB_INTERVIEW`, `CONFERENCE_TRAINING`, `TOURISM_FAMILY_VISIT`, `OTHER_VALID_REASON`).
   - Selecting `OTHER_VALID_REASON` requires a concrete, non-abusive, non-blank explanation (`10-300` chars).
5. **Step 5 — Short-Stay Duration & Dates (`/onboarding/short-stay/duration`)**:
   - Prompt: `How long do you need to stay?`
   - Presets: `ONE_DAY` (1 night), `TWO_DAYS` (2 nights), `THREE_DAYS` (3 nights), `ONE_WEEK` (7 nights), `TWO_WEEKS` (14 nights), `ONE_MONTH` (30 nights), `CUSTOM`.
   - `CUSTOM` requires `startDate` (`>= today`), `endDate` (`> startDate`), and verified `nights` (`1..90` platform maximum). Rejects impossible dates, negative durations, and 0-night stays.
6. **Step 6 — Consent & Progressive Preferences (`/onboarding/preferences`)**:
   - Displays mandatory consent notice before optional preference collection:
     `"We use your preferences to show relevant rental options. You can update or delete your preferences at any time."`
   - Renders category-specific progressive-disclosure steps (skip optional questions, go back without losing state, update/reset/delete anytime).
7. **Step 7 — Review & Personalized Results (`/onboarding/review`, `/onboarding/complete`)**:
   - Shows summary, allows edit/reset/export/delete/consent withdrawal, and transitions to strictly filtered, explainable discovery results.

## 2. UI & Accessibility Standards

- Mobile-first, one primary question per screen, accessible `<nav>` / `role="progressbar"` (`aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext`).
- Real SVG icons only (zero emojis), rectangular/rounded-md primary buttons (`rounded-md`/`rounded-lg`, zero pill-shaped primary buttons), zero purple gradients, zero cursor animations, zero fake counters/reviews/match percentages.
- Every input/select/radio/checkbox has explicit `<label htmlFor>`, helper text, visible focus ring (`:focus-visible`), required/optional indicators, and `role="alert"` + `aria-describedby` error identification.
