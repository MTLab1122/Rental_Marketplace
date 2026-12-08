# Personalization & Transparent Recommendation Engine

## 1. Strict Non-Negotiable Segregation Rules

1. Renter category is evaluated **before** returning or ranking any property:
   - `STUDENT` -> `STUDENTS_ONLY` properties only
   - `FAMILY` -> `FAMILIES_ONLY` properties only
   - `JOB_HOLDER` -> `JOB_HOLDERS_ONLY` properties only, strictly matching selected `genderAccommodationPreference` (`MALE_ONLY`, `FEMALE_ONLY`, `MIXED`; `PREFER_NOT_TO_SAY` restricts to `MIXED` / non-gender-restricted properties so single-gender rules are never violated)
   - `SHORT_STAY` -> `supportsShortStay === true` (or `SHORT_STAY_ONLY`), supporting the selected `stayDurationDays` (`minStayDays <= days <= maxStayDays`), `stayReason` (when restricted by `allowedStayReasons`), and conflict-free availability over `[startDate, endDate]`.
2. Budget, guest/occupant count, accessibility (`isAccessible`), and required amenities strictly filter results unless the user explicitly toggles filter relaxation.

## 2. Transparent Weighted Recommendation Factors

Every recommendation is computed using deterministic, auditable weights (no black-box AI scoring, no fake `% Match` badges, no fake popularity numbers):

1. Eligibility match (hard gate + factor weight)
2. Stay-purpose / stay-reason match (+18)
3. Budget match (+15 within budget)
4. Locality match (+15)
5. Distance / proximity match (+10)
6. Property-type match (+10)
7. Bedroom & occupancy match (+8)
8. Amenity match (+8)
9. Availability / date match (+8)
10. Verification status (+6)
11. Listing freshness (+3)
12. Landlord response rate (+3)
13. Real review quality (+2, only when verified reviews exist)
14. Report history & moderation status (penalty / exclusion)

Every returned recommendation includes human-readable `reasons: string[]` derived directly from matched factors (e.g., `"Matches your student budget"`, `"Supports short stays"`, `"Matches your selected dates"`, `"Female-only accommodation"`, `"Verified landlord"`, `"Within your selected locality"`). Recommendations with zero explainable reasons are suppressed.
