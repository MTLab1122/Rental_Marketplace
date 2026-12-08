# Personalized Onboarding Data Model Specification

## 1. Shared Enum Extensions (`packages/shared-types/src/enums.ts` & `apps/api/prisma/schema.prisma`)

- `PrimaryIntent`: `LANDLORD`, `RENTER`
- `TenantType`: `STUDENT`, `FAMILY`, `JOB_HOLDER`, `SHORT_STAY`
- `PropertyEligibility`: `STUDENTS_ONLY`, `FAMILIES_ONLY`, `JOB_HOLDERS_ONLY`, `SHORT_STAY_ONLY`
- `GenderAccommodationPreference`: `MALE_ONLY`, `FEMALE_ONLY`, `MIXED`, `PREFER_NOT_TO_SAY`
- `PropertyGenderPolicy`: `MALE_ONLY`, `FEMALE_ONLY`, `MIXED`, `FAMILY_ONLY`
- `ShortStayReason`: `HOSPITAL_MEDICAL_CARE`, `MEDICAL_APPOINTMENT`, `ACADEMIC_EVENT`, `EXAM_OR_TEST`, `WEDDING_FAMILY_EVENT`, `BUSINESS_OFFICIAL_VISIT`, `JOB_INTERVIEW`, `CONFERENCE_TRAINING`, `TOURISM_FAMILY_VISIT`, `OTHER_VALID_REASON`
- `StayDurationPreset`: `ONE_DAY`, `TWO_DAYS`, `THREE_DAYS`, `ONE_WEEK`, `TWO_WEEKS`, `ONE_MONTH`, `CUSTOM`
- `ConsentScope`: `PERSONALIZATION_PREFERENCES`, `SEARCH_ALERTS`, `ANALYTICS`

## 2. New Prisma Models & Extended Property/Profile Columns

- `UserPreference` (`user_preferences`): stores `primaryIntent`, `renterCategory`, `stayPurpose`, `stayDurationPreset`, `stayStartDate`, `stayEndDate`, `stayNights`, `shortStayReasonCode`, `customReasonExplanation`, `genderPreference`, `preferredLocalities`, `maxMonthlyRentPkr`, `maxNightlyBudgetPkr`, `maxTotalStayBudgetPkr`, `maxSecurityDepositPkr`, `preferredPropertyType`, `minBedrooms`, `furnishingPreference`, `requiredAmenities`, `moveInDate`, `maxDistanceKm`, `requiresPublicTransport`, `requiresParking`, `petPolicyPreference`, `requiresAccessibility`, `occupantsCount`, `preferredContactMethod`, `categoryDetails` (JSON for strictly non-sensitive category attributes), `expiresAt`.
- `PreferenceHistory` (`preference_histories`): append-only change records (`actorId`, `preferenceId`, `changeType`, `snapshotSummary`, `createdAt`).
- `UserConsent` (`user_consents`): `userId` / `sessionHash`, `scope`, `granted`, `consentVersion`, `policyText`, `grantedAt`, `withdrawnAt`.
- `ShortStayReasonConfig` (`short_stay_reason_configs`) & `StayDurationConfig` (`stay_duration_configs`): admin-managed policy catalog.
- `Property` extensions: `supportsShortStay`, `minStayDays`, `maxStayDays`, `dailyRentPkr`, `weeklyRentPkr`, `allowedStayReasons`, `genderPolicy`, `maxOccupancy`, `isAccessible`, `petPolicy`, `parkingAvailable`, `hasWorkspace`, `hasKitchen`, `hasLaundry`, `hasWifi`, `hasMess`, `separateEntrance`, `studyFriendly`, `familyFriendly`, `publicTransportNearby`.
- `UserConsent` + `DataDeletionRequest` (`data_deletion_requests`): real backend persistence for privacy & deletion rights.
