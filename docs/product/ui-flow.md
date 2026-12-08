# Onboarding UI Flow, Accessibility & Verification Plan

## 1. Web Routes (`apps/web/app/onboarding/...`)

- `/` (`apps/web/app/page.tsx`): Intent-first welcome gateway using approved hero headline/copy/CTAs; hides listings until intent is chosen; after intent/onboarding completion, presents personalized explainable recommendations and filter search.
- `/onboarding`: Redirects/renders Step 1 welcome entry.
- `/onboarding/welcome`: Step 1 (`I am looking for a place to stay` vs `I am a landlord`).
- `/onboarding/renter`: Step 2 (`Student`, `Family`, `Job holder or working professional`, `Short stay`).
- `/onboarding/student`: Student quick entry + transition to progressive student preferences.
- `/onboarding/family`: Family quick entry + transition to progressive family preferences.
- `/onboarding/professional`: Step 3 (`Male-only accommodation`, `Female-only accommodation`, `Mixed or shared accommodation`, `Prefer not to say`).
- `/onboarding/short-stay`: Overview entry -> routes to Step 4 `/onboarding/short-stay/reason`.
- `/onboarding/short-stay/reason`: Step 4 (10 validated reasons + required custom explanation for `Other valid reason`).
- `/onboarding/short-stay/duration`: Step 5 (7 duration presets + custom start date, end date, and verified nights calculator).
- `/onboarding/preferences`: Consent gate + progressive multi-stage preference builder (common + category-specific fields, back/skip controls, clear validation).
- `/onboarding/review`: Summary review, edit links, consent withdrawal, export/delete actions.
- `/onboarding/complete`: Completion confirmation + transparent explainable recommendations.

## 2. Accessibility & Privacy Verification Plan

- **WCAG 2.2 AA**: Native `<button>`, `<fieldset>`/`<legend>`, `<label htmlFor>`, `aria-required`, `aria-invalid`, `aria-describedby`, `role="alert"`, keyboard focus management, `progressbar` ARIA attributes, >= 4.5:1 contrast, real SVG icons, zero pill primary buttons, zero purple gradients.
- **Test Suites**: Unit, API/Supertest, Security/Anti-Leakage, Accessibility, Performance, Short-Stay Date/Reason Validation, Consent/Privacy, and Live Browser (Chrome DevTools / Playwright) end-to-end checks.
