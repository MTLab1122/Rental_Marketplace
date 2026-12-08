# PeshawarRent Personalized Discovery & Stay-Purpose Onboarding — Current State Audit

**Audit Date**: 2026-12-04  
**Scope**: `packages/shared-types`, `packages/config`, `packages/ui`, `apps/api`, `apps/web`, `apps/admin`, `apps/mobile`

---

## 1. Current Onboarding Flow

- **Web (`apps/web`)**: No dedicated onboarding wizard exists. Visitors land directly on `apps/web/app/page.tsx`, which defaults `tenantType` to `TenantType.STUDENT` in `localStorage` (`apps/web/lib/auth-context.tsx`) and immediately displays featured and recently listed properties before any user intent selection.
- **Mobile (`apps/mobile`)**: `apps/mobile/lib/core/router/app_router.dart` redirects to `/onboarding` (`apps/mobile/lib/features/onboarding/presentation/screens/onboarding_screen.dart`) when `SecureStorageService.isOnboardingCompleted()` is false. That screen only offers `Student Mode` vs `Family Mode`, writes to `FlutterSecureStorage`, and never persists preferences to the backend API.

## 2. Current User Roles

- `UserRole` in `packages/shared-types/src/enums.ts` and `UserRoleName` in `apps/api/prisma/schema.prisma`: `TENANT`, `LANDLORD`, `ADMIN`, `SUPER_ADMIN`, `MODERATOR`, `SUPPORT`.
- `AuthService.register` (`apps/api/src/modules/auth/auth.service.ts`) requires `tenantType` (`STUDENT` or `FAMILY`) whenever `role === TENANT`, creating either a `TenantProfile` or `LandlordProfile`.

## 3. Current Property Model

- `Property` in `apps/api/prisma/schema.prisma` (L510–580) stores `eligibility` (`STUDENTS_ONLY | FAMILIES_ONLY`), `propertyType` (`SINGLE_ROOM, SHARED_ROOM, HOSTEL, PORTION, APARTMENT, HOUSE, RESIDENTIAL_UNIT`), `status`, `monthlyRentPkr`, `securityDepositPkr`, `bedrooms`, `bathrooms`, `areaSqFt`, `furnishing`, `latitude`, `longitude`, `availableFromDate`, `isAvailable`, `isFeatured`, and relations to `Locality`, `PropertyImage`, `PropertyAmenity`, `Inquiry`, `Booking`.
- **Gaps**: No `supportsShortStay`, `minStayDays`, `maxStayDays`, `dailyRentPkr`, `weeklyRentPkr`, `allowedStayReasons`, `genderPolicy`, `maxOccupancy`, `isAccessible`, `petPolicy`, `parkingAvailable`, `hasWorkspace`, `hasKitchen`, `hasLaundry`, `hasWifi`, `hasMess`, `separateEntrance`, `studyFriendly`, `familyFriendly`, or `publicTransportNearby`.

## 4. Current Eligibility Model

- `PropertyEligibility` only contains `STUDENTS_ONLY` and `FAMILIES_ONLY`.
- `TenantType` only contains `STUDENT` and `FAMILY`.
- `validateEligibilityAndPropertyType` (`apps/api/src/modules/property/property.validator.ts`) only maps `STUDENTS_ONLY -> STUDENT_PROPERTY_TYPES` and `FAMILIES_ONLY -> FAMILY_PROPERTY_TYPES`.
- **Gaps**: No `JOB_HOLDER` / `JOB_HOLDERS_ONLY` or `SHORT_STAY` / `SHORT_STAY_ONLY` eligibility support.

## 5. Current Search Model

- `PublicPropertyController.search` (`GET /api/v1/properties`) uses `SearchPropertyQueryDto` (`apps/api/src/modules/property/dto/property.dto.ts`) and `PropertyService.searchPublic`.
- Filters by `eligibility` / `tenantType`, `localityId`, `propertyType`, `minRent`, `maxRent`, `minBedrooms`, `maxBedrooms`, `minBathrooms`, `furnished` / `furnishing`, `amenityIds`, `search`, GPS radius, and `sort`/`sortBy`.
- **Gaps**: No filtering by `genderPreference`, `supportsShortStay`, `stayReason`, `stayDurationDays`, `startDate`/`endDate` availability overlap, `guestCount`, `accessibilityRequired`, `petPolicy`, or `parkingRequired`. Public list responses still return raw `coordinates` (`latitude`/`longitude`).

## 6. Current Recommendation Model

- `RecommendationService` (`apps/api/src/modules/discovery/recommendation.service.ts`) implements `getForYou`, `getSimilar`, `getNearby`, and `getTrending`.
- Enforces Student/Family eligibility only, uses favorites, `RecentlyViewedProperty`, `SavedSearch`, quality snapshots, and age to compute a black-box numeric score (`0-100`).
- Web (`apps/web/components/RecommendationFeed.tsx`) renders `{item.score}% Match` badges (disallowed by new transparent recommendation policy).

## 7. Current Preference Model

- `TenantProfile` (`apps/api/prisma/schema.prisma` L430–445) only stores `tenantType`, `institutionName`, `studentIdCardUrl`, `familyMembersCount`, and `preferredLocalities` (String[]).
- `NotificationPreference` (L1065–1081) stores alert channel toggles and `quietHoursStart`/`quietHoursEnd`.
- **Gaps**: No `UserPreference`, `OnboardingSession`, or `PreferenceHistory` models; no category-specific preference fields for Student, Family, Job Holder, or Short Stay.

## 8. Current Stay-Purpose Model

- **Does not exist.** No `StayPurpose` or `PrimaryIntent` (`LANDLORD` vs `RENTER`) model exists in DB, backend, web, admin, or mobile.

## 9. Current Stay-Duration Model

- **Does not exist.** No `StayDurationPreset` (`ONE_DAY`, `TWO_DAYS`, `THREE_DAYS`, `ONE_WEEK`, `TWO_WEEKS`, `ONE_MONTH`, `CUSTOM`) or night-count validation model exists.

## 10. Current Gender-Preference Model

- **Does not exist.** No `GenderAccommodationPreference` (`MALE_ONLY`, `FEMALE_ONLY`, `MIXED`, `PREFER_NOT_TO_SAY`) model or property-level gender accommodation policy exists.

## 11. Current Short-Stay-Reason Model

- **Does not exist.** No `ShortStayReason` enum/table, admin reason management, or custom-explanation validation exists.

## 12. Current Consent Model

- **Web**: `CookieConsentBanner.tsx` stores cookie consent only in client `localStorage` (`peshawar_rent_cookie_consent`); `apps/web/app/data-deletion/page.tsx` is a client-side `setTimeout` stub returning fake IDs (`DEL-XXXXXX`).
- **Backend**: `DataPlatformService` has admin-only export/anonymization (`/admin/data-platform/*`), but there is **no** user-facing `UserConsent` model, preference consent checkpoint, consent withdrawal, or self-service preference export/delete API.

## 13. Current Audit-Log Model

- `AuditLog` (`apps/api/prisma/schema.prisma` L854–877) and `AuditService` (`apps/api/src/common/audit/audit.service.ts`) persist immutable logs with `actorId`, `action`, `targetType`, `targetId`, `before`, `after`, `ipAddress`, `userAgent`.
- **Gaps**: `maskSensitiveData` (`apps/api/src/common/security/sanitization.ts` L229–238) only masks `password`, `token`, `secret`, `authorization`, `cookie` — it does **not** mask `cnic`, `phone`, `email`, `address`, or payment fields in audit snapshots. No audit events exist for onboarding, preferences, stay purpose/duration/reason, gender selection, or consent actions.

## 14. Current API Endpoints

- Auth: `/api/v1/auth/{register,login,refresh,logout,me,profile,forgot-password,reset-password}`
- Discovery/Properties: `/api/v1/properties`, `/api/v1/properties/{featured,recent,:id,:id/view}`, `/api/v1/recommendations/{for-you,similar/:id,nearby,trending,recently-viewed}`, `/api/v1/saved-searches`, `/api/v1/events/*`
- Admin: `/api/v1/admin/{auth/*,users/*,properties/*,audit-logs,analytics/*,settings/*,verifications/*,reports/*}`
- **Gaps**: No `/api/v1/onboarding/*`, `/api/v1/preferences/*`, `/api/v1/consent/*`, `/api/v1/admin/discovery-taxonomy/*` or `/api/v1/admin/onboarding-analytics` endpoints.

## 15. Current UI Components (`apps/web`)

- `Navbar.tsx`, `PropertyCard.tsx`, `PropertyFilterBar.tsx`, `RecommendationFeed.tsx`, `TrendingSection.tsx`, `CookieConsentBanner.tsx`, `FeedbackWidget.tsx`, `MotionSystem.tsx`, `ScrollRevealObserver.tsx`.
- **Gaps / Conflicts**:
  - `apps/web/app/page.tsx` shows listings immediately before intent selection, contains hardcoded fake locality metrics (`42+ Listings`, `Avg PKR 38,000/mo`), `DHA Peshawar` (not in canonical 15 localities), fake 5-star testimonials, and marketing claim `"Rent Your Property in 72 Hours"`.
  - `Navbar.tsx` and other pages use `rounded-full` pill badges (`Navbar.tsx` L39, L134, etc.); `apps/admin` uses `text-purple-400`/`bg-purple-500` and `rounded-full`.
  - `apps/web/lib/auth-context.tsx` stores user/token in `localStorage`; `apps/web/lib/api.ts` returns fake review ratings (`4.8`), fake verification status, and fake tokens when DB is offline.

## 16. Current Mobile Screens (`apps/mobile`)

- `onboarding_screen.dart` (Student/Family only), `register_screen.dart` (Student/Family only), `home_screen.dart`, `search_screen.dart`, `profile_screen.dart`, `create_listing_wizard_screen.dart`.
- **Gaps**: `api_client.dart`/`peshawar_constants.dart` point to port `3000` instead of `4000`; `PropertyType` in `property_model.dart` (`hostelBed, fullHouse, upperPortion, lowerPortion, studio`) drifts from backend `PropertyType`; `home_feed_provider.dart` and `search_provider.dart` call `/properties/search` instead of `/properties`; Flutter SDK is not installed on the current host.

## 17. Current Admin Screens (`apps/admin`)

- `app/page.tsx`, `app/analytics/page.tsx`, `app/properties/page.tsx`, `app/tenants/page.tsx`, `app/audit-logs/page.tsx`, `app/retention/page.tsx`, `app/localities/page.tsx`, `app/settings/page.tsx`.
- **Gaps**: `app/page.tsx` and `app/analytics/page.tsx` have fake hardcoded fallback stats (`142` users, `5.2%` / `8.4%` conversion, `1.8h` / `< 4h` SLA), purple accent classes (`text-purple-400`, `bg-purple-500`), pill classes (`rounded-full`), and field mismatches with backend APIs. No admin screens exist for stay-purpose/duration/reason/gender/preference analytics or taxonomy management.

## 18. Current Test Coverage

- **API**: Jest specs in `apps/api/src/**/*.spec.ts` (mocked Prisma) + `apps/api/test/`.
- **Web**: 71 `node:test` tests in `apps/web/tests/*.test.js` + 8 static audit scripts in `apps/web/scripts/audits/`.
- **Admin**: 2 `node:test` files in `apps/admin/tests/`.
- **Mobile**: 8 Dart test files in `apps/mobile/test/` (cannot run locally without Flutter SDK).
- **Gaps**: No Playwright browser tests (only cached Chromium in `%LOCALAPPDATA%\ms-playwright`), no onboarding/short-stay/consent/privacy/recommendation-transparency tests, and no live Postgres DB instance on host.

## 19. Current Accessibility Gaps

- `apps/web/app/page.tsx` uses clickable `<div role="button">` intent cards instead of native `<button>`/`<Link>` elements.
- No multi-step onboarding progressbar with `aria-valuenow`/`aria-valuetext` or screen-reader live-region error summaries (`role="alert"`, `aria-live="polite"`).
- `apps/admin` uses raw emojis in headings (`📈`, `👥`, `🏠`, `🛡️`, `⚡`).

## 20. Current Privacy Gaps

- `apps/web/lib/auth-context.tsx` stores user PII (`fullName`, `email`, `phoneNumber`) in `localStorage`.
- `apps/web/lib/api.ts` returns raw coordinates on public property summaries.
- No explicit consent screen (`"We use your preferences to show relevant rental options..."`) before optional preference collection.
- No preference retention policy, history viewer, self-service preference export/deletion, or consent withdrawal workflow.
