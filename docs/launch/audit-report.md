# PeshawarRent Production Readiness & System Audit Report

**Audit Date**: 2026-12-07  
**Auditor**: Master Engineering & Release Readiness Review  
**Scope**: Full inspection of real source files across `packages/*`, `apps/api`, `apps/web`, `apps/admin`, `apps/mobile`, `infra/*`, `scripts/*`, and `.github/workflows/*`.

---

## 1. Current System Architecture

- **Monorepo**: pnpm workspace (`pnpm@12.18.0`) comprising shared libraries (`packages/shared-types`, `packages/config`, `packages/ui`) and four runtime apps:
  - `apps/api`: NestJS REST + WebSocket backend (`PORT=4000`, global prefix `/api/v1`, Prisma 6 + Redis, Pino logging).
  - `apps/web`: Next.js 15 App Router public/tenant/landlord web application (`PORT=3000`).
  - `apps/admin`: Next.js 15 App Router internal moderation/operations dashboard (`PORT=3001`).
  - `apps/mobile`: Flutter mobile application (Riverpod + GoRouter + Dio + FlutterMap).
- **Local Host Constraints**: `psql`, `redis-cli`, `docker`, `flutter`, and `dart` are `NOT_INSTALLED` on the Windows host (`localhost:5432` PostgreSQL and `localhost:6379` Redis are offline).

---

## 2. Current Database Schema

- Schema defined in `apps/api/prisma/schema.prisma` (55+ Prisma models, 35+ enums) plus migrations under `apps/api/prisma/migrations/` including `20261204_personalized_onboarding_short_stay`.
- **Verified Models**: `User`, `Role`, `UserRole`, `Permission`, `RolePermission`, `RefreshToken`, `TenantProfile`, `LandlordProfile`, `AdminProfile`, `Locality`, `Property`, `PropertyImage`, `Amenity`, `PropertyAmenity`, `PropertyViewEvent`, `Favorite`, `Inquiry`, `Conversation`, `ConversationParticipant`, `Message`, `Notification`, `DeviceToken`, `Report`, `VerificationRecord`, `AuditLog`, `SystemSetting`, `Review`, `ReviewReply`, `ReviewReport`, `ReviewModeration`, `LandlordReputationSnapshot`, `PropertyQualitySnapshot`, `SavedSearch`, `SearchAlert`, `BookingRequest`, `Booking`, `PaymentMethod`, `PaymentIntent`, `Payment`, `Transaction`, `Refund`, `Receipt`, `AgreementTemplate`, `RentalAgreement`, `AgreementSignature`, `Dispute`, `DisputeMessage`, `LedgerEntry`, `Lead`, `Campaign`, `PromoCode`, `Promotion`, `SubscriptionPlan`, `Subscription`, `Invoice`, `CreditNote`, `Referral`, `ReferralReward`, `Payout`, `RevenueEvent`, `UserPreference`, `PreferenceHistory`, `UserConsent`, `DataDeletionRequest`, `ShortStayReasonConfig`, `StayDurationConfig`.
- **Gaps**:
  - Live PostgreSQL + PostGIS migration execution (`prisma migrate deploy` / `prisma db seed`) is blocked locally due to missing DB runtime.
  - `apps/api/prisma/seed.ts` (L205-206) falls back to hardcoded default admin credentials `'PeshawarAdmin2026!#'` even in `--production-reference-only` / production mode unless overridden by env vars.
  - No database-backed or endpoint-backed admin management APIs exist for `Amenity` or `PropertyType` taxonomy configs (`PropertyType` is only a Prisma enum; `Amenity` has no admin controller).

---

## 3. Current API Endpoints

Inspected all 24 NestJS controllers under `apps/api/src/`:

- **Auth & Users**: `/auth/*`, `/admin/auth/*`, `/admin/users/*`
- **Properties & Localities**: `/properties/*`, `/landlord/properties/*`, `/landlord/dashboard`, `/admin/properties/*`, `/localities/*`, `/admin/localities/*`
- **Onboarding & Personalization**: `/onboarding/{config,session,intent,preferences,preferences/export,preferences/history,consent,recommendations}`, `/privacy/deletion-requests`, `/admin/onboarding/{analytics,taxonomy}`
- **Discovery, Search & AI**: `/recommendations/*`, `/saved-searches/*`, `/notification-preferences`, `/events/*`, `/search/semantic`, `/landlord/properties/:id/{quality-suggestions,price-insights}`, `/admin/{risk,intelligence,moderation}/*`
- **Messaging, Inquiries, Notifications, Reviews, Reports**: `/inquiries/*`, `/landlord/inquiries/*`, `/conversations/*`, `/notifications/*`, `/devices/*`, `/properties/:id/reviews`, `/reviews/*`, `/reports/*`, `/admin/{reviews,reports}/*`
- **Bookings, Escrow, Payments, Monetization, Admin Governance**: `/bookings/*`, `/disputes/*`, `/agreements/*`, `/payments/*`, `/admin/transactions/*`, `/monetization/*`, `/admin/{analytics,audit-logs,settings,jobs,data-platform,verifications,media}/*`, `/support/*`, `/supply/*`, `/growth/*`, `/reliability/*`, `/feedback`, `/experiments/*`.
- **Gaps Found**:
  - `ScaleController` (`apps/api/src/modules/scale/scale.controller.ts`): zero authentication/role guards on `/reliability/slos`, `/reliability/feature-freeze`, `/reliability/error-budget/simulate` (debug/chaos endpoint exposed openly in prod!), `/feedback`, `/experiments/*`.
  - `PaymentController` (`apps/api/src/modules/payment/payment.controller.ts`): `POST /payments/:id/verify-manual` lacks landlord/admin authorization inside `PaymentService.verifyManualPayment` (any authenticated user could self-verify manual slips!); `GET /payments/receipts/:receiptNumber` has zero `@UseGuards(JwtAuthGuard)`; `GET /payments/:id/receipt` lacks participant/admin ownership check.
  - `BookingController`: `POST /bookings/cron/expire` lacks `@Roles(ADMIN, SUPER_ADMIN)`.
  - Missing admin endpoints for `Amenity` management and `PropertyType` configuration, and no runtime `BackupController`/verification status endpoint.

---

## 4. Current Web Routes

45 Next.js `page.tsx` routes under `apps/web/app/`:

- Public landing & discovery: `/`, `/properties`, `/properties/[slug]`, `/students`, `/families`, `/for-landlords`, `/pricing`, `/about`, `/services`, `/contact`, `/referrals`, `/areas/[localitySlug]`, `/rentals/peshawar/[localitySlug]`, `/rentals/peshawar/[localitySlug]/{students,families}`, `/guides`, `/guides/[slug]`.
- Onboarding wizard (12 routes): `/onboarding`, `/onboarding/{welcome,renter,student,family,professional,short-stay,short-stay/reason,short-stay/duration,preferences,review,complete}`.
- Legal & Privacy: `/privacy-policy`, `/terms-and-conditions`, `/cookie-policy`, `/refund-policy`, `/data-deletion`.
- Auth & User/Landlord Portals: `/login`, `/register`, `/forgot-password`, `/reset-password`, `/favorites`, `/inquiries`, `/messages`, `/notifications`, `/profile`, `/profile/notifications`, `/saved-searches`, `/bookings`, `/bookings/new`, `/bookings/[id]`, `/bookings/[id]/payment`, `/agreements`, `/agreements/[id]/sign`, `/disputes`, `/checkout/promotion`, `/receipts/[number]`, `/landlord`, `/landlord/{inquiries,verification,properties,properties/new,properties/[id]/edit,properties/[id]/analytics}`.

---

## 5. Current Admin Routes

27 admin pages under `apps/admin/app/`: `/`, `/login`, `/command-center`, `/analytics`, `/onboarding-analytics`, `/properties`, `/moderation`, `/verifications`, `/users`, `/tenants`, `/landlords`, `/reports`, `/localities`, `/audit-logs`, `/revenue`, `/crm/leads`, `/campaigns`, `/subscriptions`, `/invoices`, `/seo`, `/discovery`, `/bookings`, `/ledger`, `/disputes`, `/risk`, `/intelligence`, `/jobs`, `/events`, `/cache`, `/retention`, `/settings`, `/feature-flags`, `/reliability`.

- **Gaps**: No admin screens/panels for managing **Amenities** and **Property Types** (alongside stay reasons, stay durations, and localities), and `AdminShell.tsx` / child pages have fake fallbacks, purple styling, `rounded-full` pills, and emojis.

---

## 6. Current Mobile Screens

25 screens & widgets under `apps/mobile/lib/features/`:

- Onboarding, Login, Register, Home, Search, Saved Searches, Favorites, Property Detail, Inquiries, Messages/Chat, Notifications & Preferences, Profile, Referrals, Landlord Dashboard, Create Listing Wizard, Edit Listing, My Listings, Landlord Inquiries, Landlord Subscription, Landlord Verification, Listing Analytics.
- **Gaps**:
  - `landlord_subscription_screen.dart` L52 calls `_promoController.disposeProject()` (custom helper) with hardcoded promo codes `PESHAWAR2026`/`FIRSTBOOST50`, fake offline submission, and unsupported claims (`Priority moderation (< 2 hours)`, `Instant moderation bypass`).
  - Multiple screens (`ai_listing_quality_widget.dart`, `for_you_carousel.dart`, `recently_viewed_widget.dart`, `trending_properties_widget.dart`, `create_listing_wizard_screen.dart`, `profile_screen.dart`, `referral_screen.dart`, `saved_searches_screen.dart`, `similar_properties_carousel.dart`) render raw Unicode emojis.

---

## 7. Current Integrations

- **Database & Cache**: Prisma (`PrismaService`) & ioredis (`RedisService`) — configured cleanly via env vars, falling back in local dev only when offline.
- **Payment Providers (`apps/api/src/modules/payment/providers/`)**:
  - `JazzCashProvider`, `EasypaisaProvider`, `StripeProvider` — **CRITICAL**: All three currently allow signature verification bypass (`if (signature && signature !== 'test_signature')` defaulting `isValid = true` when empty or `test_signature`) and fall back to `'mock_jazzcash_salt'` / `'mock_easypaisa_key'` / `'whsec_test'` / `'MOCK_MERCHANT'` / `'MOCK_STORE'`.
- **Object Storage (`apps/api/src/modules/media/storage/s3-storage.adapter.ts`)**: Hardcodes `'minioadmin'` / `'minioadmin123'` defaults when `S3_ACCESS_KEY_ID`/`S3_SECRET_ACCESS_KEY` are unset, even in production.
- **AI / Embeddings (`apps/api/src/modules/ai/ai.service.ts`)**: Deterministic offline vector generator when `AI_ENABLED !== 'true'`; must clearly ensure no fake quality averages are injected.
- **Next.js Proxy (`apps/web/next.config.ts`, `apps/admin/next.config.ts`)**: Rewrites `/api/v1/*` using `${NEXT_PUBLIC_API_URL}/api/v1/:path*`, which double-prefixes `/api/v1` if `NEXT_PUBLIC_API_URL` already ends with `/api/v1`.

---

## 8. Current Dummy Data

Verified active dummy/synthetic data paths across codebase:

1. **`apps/web/lib/mock-data.ts` + `apps/web/lib/api.ts`**:
   - `api.ts` defaults `API_BASE_URL` to port `3000` (`http://localhost:3000/api/v1`), imports `MOCK_PESHAWAR_LOCALITIES` & `MOCK_PESHAWAR_PROPERTIES` (with Unsplash stock images & fake `propertyCount` & `DHA Peshawar`), and `shouldUseMockData()` serves synthetic properties, fake reviews, fake conversations, fake bookings, fake favorites (`DEMO_FAVORITES_KEY`), fake inquiries (`DEMO_INQUIRIES_KEY`), fake saved searches (`peshawar_demo_saved_searches`), and fake tokens (`mock-jwt-token-`).
2. **`apps/web/app/login/page.tsx` & `apps/web/app/register/page.tsx`**:
   - `login/page.tsx` exposes `"Quick Demo Login"` (`DEMO_USERS`), fake credential-bypass catch fallback (`mock-jwt-token-`), and `setTimeout` Google mock (`google-jwt-token-`).
   - `register/page.tsx` L54-61 falls back on API error to `mock-jwt-token-`.
3. **`apps/web/app/contact/page.tsx` & `apps/web/app/checkout/promotion/page.tsx` & `apps/web/app/for-landlords/page.tsx`**:
   - `contact/page.tsx` L165 fabricates `Ticket #PR-${Math.random()}` client-side instead of calling backend `/support/tickets` or `/monetization/leads`.
   - `checkout/promotion/page.tsx` L60-85 uses `setTimeout` + hardcoded promo codes instead of backend `/monetization/promo-codes/validate` and `/monetization/promotions/apply`.
   - `for-landlords/page.tsx` L45-54 sets `submitted = true` even when `/api/v1/monetization/leads` fails (`!res.ok` / `catch`).
4. **`apps/api`**:
   - `onboarding.constants.ts` / `onboarding.repository.ts`: `buildDevCatalogProperties()` returns 9 hardcoded listings with Unsplash image URLs (must NEVER be used in production or mistaken for real DB data).
   - `admin-analytics.service.ts` L133 & L144: returns fake fallback `avgModerationHours = 2.4` and `conversionPercent = 4.5` when counts are 0, and `tenants.total` omits `JOB_HOLDER` & `SHORT_STAY`.
   - `marketplace-intelligence.service.ts` L27, L45, L62-63, L67: returns fake `150` search fallback, `avgResponseRate = 88.5`, hardcoded `avgDaysToInquiry = 3.4`, `avgDaysToBooking = 8.2`, and `listingQualityScoreAverage = 82.4`.
   - `scale/experimentation.service.ts` (`seedDefaultExperiments()`) & `scale/reliability.service.ts` (`seedInitialFeedback()` & hardcoded SLO telemetry values like `99.91%`).
   - `prisma/seed.ts` L206: default admin password `'PeshawarAdmin2026!#'`.
5. **`apps/admin`**:
   - `lib/api.ts` L6: defaults `API_BASE_URL` to `http://localhost:3001/api/v1` (wrong port!).
   - `app/page.tsx` L44: fake `avgModerationHours: 1.8`.
   - `app/revenue/page.tsx` L142-215: hardcoded mix (`68%`/`24%`/`8%`) & hardcoded locality amounts (`PKR 145,000/mo`, etc.) & non-canonical `DHA`.
   - `app/command-center/page.tsx` L20-105: hardcoded `gates` all `'PASSED'` and fake fallback telemetry (`99.98%`, `242 ms`, `428` WebSockets, `148` verified listings, `1240` active tenants).
6. **`scripts/`**:
   - `scripts/deployment/production-cutover-verify.js` & `scripts/performance/load-test-benchmark.js`: print fabricated metrics (`200 OK (18ms)`, `38% CPU`, random jittered latencies) without hitting live endpoints!

---

## 9. Current Placeholder Content

- `apps/web/lib/analytics.ts` L55: `console.log('[RentPeshawar Analytics] ...')` in production code.
- `apps/web/lib/structured-data.ts` L10 & L93: references missing assets `/logo.png` and `/images/placeholder-property.jpg` (neither file exists in `apps/web/public/`).
- `apps/web/app/students/page.tsx` L47-66: empty `icon: ''` properties + hardcoded cluster rent figures.
- `apps/web/app/checkout/promotion/page.tsx` L72, L76 and `apps/admin/app/reliability/page.tsx` L131: uses `alert(...)`.
- `apps/web/components/FeedbackWidget.tsx` L209 & multiple pages (`about`, `contact`, `families`, `for-landlords`, `not-found`, `onboarding/family`, `revenue`): include `DHA Peshawar`, which is not in canonical `PESHAWAR_LOCALITIES_CONFIG`.

---

## 10. Current Unsupported Claims

- `apps/web/app/about/page.tsx`: `"Khyber Pakhtunkhwa Verified Housing Authority"` (misleading regulatory authority claim), `"100% audited homes"`, `"100% NADRA Verified — Landlords & tenants biometric checked"`, `"< 2 Hrs Verification SLA — Fast physical on-site audit"`, `"0% Brokerage"`.
- `apps/web/app/pricing/page.tsx`: `"Most Popular"` badge, `"Priority verification (Under 2 hours)"`, `"Instant moderation bypass (trusted status)"` (unsafe moderation bypass claim!), `"Automated rent reminder SMS to tenants"`.
- `apps/web/app/services/page.tsx`: `"Independent solar inverter & generator power guarantee"`, `"3-time hygienic meal & mess audits"`, `"48-hour resolution turnaround"`, `"0% Brokerage"`.
- `apps/web/app/students/page.tsx`: `"100% verified"`, `"guaranteed solar backup"`.
- `apps/web/app/for-landlords/page.tsx` & `apps/web/components/Footer.tsx`: `"Zero Commission"` / `"(0% Brokerage)"` marketing claims.
- `apps/mobile/lib/features/landlord/presentation/screens/landlord_subscription_screen.dart`: `"Priority moderation (< 2 hours)"`, `"Instant moderation bypass"`.
- `apps/web/lib/onboarding/config.ts` & `apps/api/src/modules/onboarding/onboarding.constants.ts`: `supportingCopy` (`"Choose whether you are listing a property..."`) differs from the required approved homepage hero supporting copy (`"Search student, family, professional, and short-stay accommodation by locality, budget, rooms, facilities, and stay duration."`).

---

## 11. Current Broken Links & Domain Inconsistencies

- Internal route check script passes (`203` internal links checked, `0` broken), EXCEPT:
  - `apps/web/lib/structured-data.ts` links broken image URLs `/logo.png` and `/images/placeholder-property.jpg`.
  - Domain inconsistency across the app: `apps/web/lib/seo.ts` uses `rentpeshawar.pk`, while `apps/web/app/referrals/page.tsx`, `apps/mobile`, and `apps/api` reference `rentalpeshawar.pk`.
  - `apps/web/app/robots.ts` allows `/login`, `/register`, `/landlord/`, `/onboarding/review`, `/onboarding/complete`, `/notifications/`.

---

## 12. Current Broken / Non-Canonical Images

- `apps/web/lib/mock-data.ts` and `apps/api/src/modules/onboarding/onboarding.constants.ts` rely on external stock Unsplash URLs (`images.unsplash.com`) rather than verified real property/uploaded assets or neutral empty states when no images are uploaded.
- `apps/web/public/` has `favicon.ico`, `favicon.svg`, `og-image.jpg`, `og-image.png`, `apple-touch-icon.png`, `placeholder-property.svg` — missing `logo.png` and `/images/placeholder-property.jpg` referenced by JSON-LD (`structured-data.ts`), and missing `manifest.webmanifest` / `manifest.json`.

---

## 13. Current Broken / Simulated Forms

- `apps/web/app/contact/page.tsx`: generates local random `#PR-xxxxxx` without persisting to API.
- `apps/web/app/for-landlords/page.tsx`: swallows API errors (`!res.ok` / `catch`) and falsely displays `"Thank you! We received your property inquiry."`
- `apps/web/app/checkout/promotion/page.tsx`: uses `setTimeout` instead of `POST /api/v1/monetization/promotions/apply` or promo validation API, and validates hardcoded promo codes in UI.
- `apps/web/app/login/page.tsx` & `apps/web/app/register/page.tsx`: bypass backend auth failure with fake `mock-jwt-token-` sessions.
- `apps/admin/app/command-center/page.tsx` & `apps/admin/app/seo/page.tsx`: swallow API errors with `.catch(() => null)` and show fake `"Canary traffic allocation updated"` / `"Sitemap request dispatched"` success messages.

---

## 14. Current Accessibility Failures

- `apps/admin/components/AdminShell.tsx` + 22+ `apps/admin/app/*/page.tsx` + multiple `apps/web` & `apps/mobile` files still render raw Unicode emojis (`📊`, `🚀`, `🛡️`, `🎓`, `👨‍👩‍👧`, `✨`, `⚠️`, `✓`, `✕`) inside UI headings/buttons/badges instead of accessible SVGs / semantic components.
- `apps/admin/app/users/page.tsx`, `analytics/page.tsx`, `bookings/page.tsx`, `revenue/page.tsx`, `app/page.tsx` use prohibited `purple-*` utility classes.
- `apps/admin/app/{analytics,bookings,campaigns,command-center,crm/leads,disputes,feature-flags,intelligence,invoices,landlords,localities,page,reliability,reports,revenue,seo,subscriptions,tenants}/page.tsx` and 6 `apps/web/app/landlord/*/page.tsx` loaders still contain `rounded-full` pills/badges/spinners (`rounded-full` badges/buttons/chips violate policy).
- `apps/web/app/checkout/promotion/page.tsx` & `apps/admin/app/reliability/page.tsx` use blocking `window.alert()`.

---

## 15. Current Performance Issues

- Real Core Web Vitals (LCP, INP, CLS) in live production traffic cannot be benchmarked cleanly without running Lighthouse/Perf against seeded production pages, and `scripts/performance/load-test-benchmark.js` currently outputs fabricated simulated latencies rather than executing real HTTP latency probes.

---

## 16. Current Security Issues

1. **Webhook Signature Bypass (CRITICAL)**: `JazzCashProvider`, `EasypaisaProvider`, and `StripeProvider` skip verification if `signature` is empty or `'test_signature'` and default secrets to mock literals (`'mock_jazzcash_salt'`, `'mock_easypaisa_key'`, `'whsec_test'`).
2. **Missing Auth/Role Guards on `ScaleController` (CRITICAL)**: `/reliability/error-budget/simulate`, `/experiments/:key/{toggle,kill,rollout}`, `/feedback` are publicly accessible without JWT/Admin roles, and the chaos simulator isn't disabled in production.
3. **IDOR & Unauthenticated PII Exposure in `PaymentController` / `PaymentService` (CRITICAL)**:
   - `GET /payments/receipts/:receiptNumber` has zero authentication guard and leaks tenant/landlord emails + property street address.
   - `GET /payments/:id/receipt` lacks participant/admin ownership verification.
   - `POST /payments/:id/verify-manual` lacks role/landlord verification in service layer (payer could verify own manual slip!).
4. **Booking Cron Endpoint Public to Any Authenticated User (HIGH)**: `POST /bookings/cron/expire` uses `JwtAuthGuard` without `RolesGuard`/`ADMIN`.
5. **Public Exact Coordinate & Street Address Leak in `SemanticSearchService` (HIGH)**: `searchSemantic()` returns `coordinates` (`lat`/`lng`) and `prop.address` on unauthenticated public search results.
6. **Hardcoded S3 & Admin Seed Defaults (HIGH)**: `S3StorageAdapter` falls back to `'minioadmin'` / `'minioadmin123'`; `seed.ts` falls back to `'PeshawarAdmin2026!#'`.
7. **Swagger `/docs` Exposed in Production (`apps/api/src/main.ts`)**: Publicly serves interactive OpenAPI spec even when `NODE_ENV === 'production'` unless gated.

---

## 17. Current Privacy Issues

- `apps/web/app/privacy-policy/page.tsx`, `terms-and-conditions/page.tsx`, `cookie-policy/page.tsx` lack an explicit Legal Review Pending notice, contain outdated descriptions ("student and family mode only", "biometric verification", "HTTP-only refresh tokens"), and omit `JOB_HOLDER` and `SHORT_STAY` privacy disclosures.
- `apps/web/lib/api.ts` writes `peshawar_demo_favorites`, `peshawar_demo_inquiries`, `peshawar_demo_saved_searches` into browser `localStorage` under demo fallback paths.
- `PaymentController` receipt endpoints expose private user email/address to unauthorized callers.

---

## 18. Current SEO Issues

- 40 of 45 Next.js pages (`/` home, `/properties`, `/properties/[slug]`, `/about`, `/services`, `/pricing`, `/contact`, `/students`, `/families`, `/for-landlords`, `/referrals`, `/areas/[localitySlug]`, `/rentals/peshawar/[localitySlug]*`, `/onboarding/*`) are `'use client'` modules with `metadata = false`, so they inherit generic root layout metadata instead of unique per-route `<title>`, `<meta name="description">`, canonical URLs, Open Graph, Twitter Cards, and route-specific `noindex` on private portals.
- `apps/web/lib/structured-data.ts` references nonexistent `/logo.png` and `/images/placeholder-property.jpg`.
- No `apps/web/app/manifest.ts` web app manifest exists yet.
- `apps/web/app/robots.ts` does not disallow private `/login`, `/register`, `/forgot-password`, `/reset-password`, `/landlord/`, `/notifications/`, `/onboarding/review`, `/onboarding/complete`.
- `apps/web/app/sitemap.ts` includes mock property URLs if `getProperties()` returns mock fallback data, and omits public info routes `/about`, `/contact`, `/services`.

---

## 19. Current Deployment Gaps

- Host lacks PostgreSQL, PostGIS, Redis, Docker, and Flutter/Dart SDKs.
- `.github/workflows/deploy-production.yml` executes placeholder `echo` commands instead of real build/migration/rollout/health-check steps.
- `scripts/deployment/production-cutover-verify.js` and `scripts/performance/load-test-benchmark.js` emit fabricated static pass strings instead of real HTTP/DB checks.
- `apps/web/next.config.ts` and `apps/admin/next.config.ts` double-append `/api/v1` in rewrites when `NEXT_PUBLIC_API_URL` includes `/api/v1`.
- Backup/restore scripts exist (`scripts/backup/*.sh`) but there is no automated verification command or admin/API operational readiness endpoint tying env, DB, Redis, storage, and backup script checks together.

---

## 20. Current Test & Script Coverage Gaps

Missing required root scripts from `package.json`:

- `test:db`, `test:mobile`, `test:security`, `test:privacy`, `test:seo`, `test:links`, `test:images`, `test:forms`, `test:consent`, `test:audit`, `test:rate-limit`, `test:payment`, `test:booking`, `test:review`, `test:notification`, `test:chat`, `test:moderation`, `test:recommendation`, `test:short-stay`, `test:personalization`
- `audit:dummy-data`, `audit:placeholder`, `audit:claims`, `audit:images`, `audit:a11y`, `audit:performance`, `audit:security`, `audit:seo`, `audit:deployment`, `audit:launch-readiness`
- Existing tests include mocked Prisma/Redis unit & Supertest specs (`apps/api`), 17 `node:test` suites (`apps/web`), and 6 tests (`apps/admin`). Live Postgres SQL tests (`test:db`) and Flutter SDK runs (`flutter test`) cannot execute until Postgres/Redis and Flutter SDK are provisioned.
