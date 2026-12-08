-- Migration: Personalized Rental Discovery, Stay-Purpose Onboarding, Short-Stay, Gender Preferences, Consent & Privacy Governance

CREATE TYPE "PrimaryIntent" AS ENUM ('LANDLORD', 'RENTER');
ALTER TYPE "TenantType" ADD VALUE IF NOT EXISTS 'JOB_HOLDER';
ALTER TYPE "TenantType" ADD VALUE IF NOT EXISTS 'SHORT_STAY';
ALTER TYPE "PropertyEligibility" ADD VALUE IF NOT EXISTS 'JOB_HOLDERS_ONLY';
ALTER TYPE "PropertyEligibility" ADD VALUE IF NOT EXISTS 'SHORT_STAY_ONLY';
CREATE TYPE "GenderAccommodationPreference" AS ENUM ('MALE_ONLY', 'FEMALE_ONLY', 'MIXED', 'PREFER_NOT_TO_SAY');
CREATE TYPE "PropertyGenderPolicy" AS ENUM ('MALE_ONLY', 'FEMALE_ONLY', 'MIXED', 'FAMILY_ONLY');
CREATE TYPE "ShortStayReason" AS ENUM (
  'HOSPITAL_MEDICAL_CARE',
  'MEDICAL_APPOINTMENT',
  'ACADEMIC_EVENT',
  'EXAM_OR_TEST',
  'WEDDING_FAMILY_EVENT',
  'BUSINESS_OFFICIAL_VISIT',
  'JOB_INTERVIEW',
  'CONFERENCE_TRAINING',
  'TOURISM_FAMILY_VISIT',
  'OTHER_VALID_REASON'
);
CREATE TYPE "StayDurationPreset" AS ENUM (
  'ONE_DAY',
  'TWO_DAYS',
  'THREE_DAYS',
  'ONE_WEEK',
  'TWO_WEEKS',
  'ONE_MONTH',
  'CUSTOM'
);
CREATE TYPE "ConsentScope" AS ENUM ('PERSONALIZATION_PREFERENCES', 'SEARCH_ALERTS', 'ANALYTICS');

ALTER TABLE "tenant_profiles"
  ADD COLUMN IF NOT EXISTS "preferredGenderPolicy" "GenderAccommodationPreference",
  ADD COLUMN IF NOT EXISTS "stayPurpose" "ShortStayReason",
  ADD COLUMN IF NOT EXISTS "stayDurationPreset" "StayDurationPreset",
  ADD COLUMN IF NOT EXISTS "expectedMoveInDate" DATE;

ALTER TABLE "properties"
  ADD COLUMN IF NOT EXISTS "dailyRentPkr" DECIMAL(12, 2),
  ADD COLUMN IF NOT EXISTS "weeklyRentPkr" DECIMAL(12, 2),
  ADD COLUMN IF NOT EXISTS "genderPolicy" "PropertyGenderPolicy",
  ADD COLUMN IF NOT EXISTS "supportsShortStay" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "minStayDays" SMALLINT,
  ADD COLUMN IF NOT EXISTS "maxStayDays" SMALLINT,
  ADD COLUMN IF NOT EXISTS "allowedStayReasons" JSONB,
  ADD COLUMN IF NOT EXISTS "maxOccupancy" SMALLINT,
  ADD COLUMN IF NOT EXISTS "isAccessible" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "petPolicy" VARCHAR(50),
  ADD COLUMN IF NOT EXISTS "parkingAvailable" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "hasWorkspace" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "hasKitchen" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "hasLaundry" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "hasWifi" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "hasMess" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "separateEntrance" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "studyFriendly" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "familyFriendly" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "publicTransportNearby" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS "user_preferences" (
  "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
  "userId" UUID,
  "sessionHash" VARCHAR(128),
  "primaryIntent" "PrimaryIntent",
  "renterCategory" "TenantType",
  "genderPreference" "GenderAccommodationPreference",
  "shortStayReason" "ShortStayReason",
  "customReasonExplanation" VARCHAR(300),
  "stayDurationPreset" "StayDurationPreset",
  "stayStartDate" DATE,
  "stayEndDate" DATE,
  "stayNights" SMALLINT,
  "preferredLocalities" JSONB,
  "maxMonthlyRentPkr" DECIMAL(12, 2),
  "maxNightlyBudgetPkr" DECIMAL(12, 2),
  "maxTotalStayBudgetPkr" DECIMAL(12, 2),
  "maxSecurityDepositPkr" DECIMAL(12, 2),
  "preferredPropertyType" "PropertyType",
  "minBedrooms" SMALLINT,
  "furnishingPreference" VARCHAR(50),
  "requiredAmenities" JSONB,
  "moveInDate" DATE,
  "maxDistanceKm" DECIMAL(5, 2),
  "requiresPublicTransport" BOOLEAN,
  "requiresParking" BOOLEAN,
  "petPolicyPreference" VARCHAR(50),
  "requiresAccessibility" BOOLEAN,
  "occupantsCount" SMALLINT,
  "preferredContactMethod" VARCHAR(30),
  "categoryDetails" JSONB,
  "consentGranted" BOOLEAN NOT NULL DEFAULT false,
  "consentGrantedAt" TIMESTAMPTZ(6),
  "expiresAt" TIMESTAMPTZ(6),
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "user_preferences_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "user_preferences_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "user_preferences_sessionHash_key" ON "user_preferences"("sessionHash");
CREATE INDEX IF NOT EXISTS "user_preferences_userId_idx" ON "user_preferences"("userId");
CREATE INDEX IF NOT EXISTS "user_preferences_renterCategory_idx" ON "user_preferences"("renterCategory");
CREATE INDEX IF NOT EXISTS "user_preferences_shortStayReason_idx" ON "user_preferences"("shortStayReason");
CREATE INDEX IF NOT EXISTS "user_preferences_stayDurationPreset_idx" ON "user_preferences"("stayDurationPreset");
CREATE INDEX IF NOT EXISTS "user_preferences_genderPreference_idx" ON "user_preferences"("genderPreference");
CREATE INDEX IF NOT EXISTS "user_preferences_expiresAt_idx" ON "user_preferences"("expiresAt");

CREATE TABLE IF NOT EXISTS "preference_histories" (
  "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
  "preferenceId" UUID,
  "userId" UUID,
  "sessionHash" VARCHAR(128),
  "changeType" VARCHAR(60) NOT NULL,
  "summary" JSONB NOT NULL,
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "preference_histories_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "preference_histories_preferenceId_fkey" FOREIGN KEY ("preferenceId") REFERENCES "user_preferences"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "preference_histories_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "preference_histories_preferenceId_idx" ON "preference_histories"("preferenceId");
CREATE INDEX IF NOT EXISTS "preference_histories_userId_idx" ON "preference_histories"("userId");
CREATE INDEX IF NOT EXISTS "preference_histories_sessionHash_idx" ON "preference_histories"("sessionHash");
CREATE INDEX IF NOT EXISTS "preference_histories_createdAt_idx" ON "preference_histories"("createdAt");

CREATE TABLE IF NOT EXISTS "user_consents" (
  "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
  "userId" UUID,
  "sessionHash" VARCHAR(128),
  "scope" "ConsentScope" NOT NULL,
  "granted" BOOLEAN NOT NULL,
  "policyVersion" VARCHAR(20) NOT NULL DEFAULT '1.0',
  "policyText" TEXT NOT NULL,
  "grantedAt" TIMESTAMPTZ(6),
  "withdrawnAt" TIMESTAMPTZ(6),
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "user_consents_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "user_consents_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "user_consents_userId_scope_idx" ON "user_consents"("userId", "scope");
CREATE INDEX IF NOT EXISTS "user_consents_sessionHash_scope_idx" ON "user_consents"("sessionHash", "scope");

CREATE TABLE IF NOT EXISTS "data_deletion_requests" (
  "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
  "userId" UUID,
  "referenceNumber" VARCHAR(40) NOT NULL,
  "requesterEmail" VARCHAR(255) NOT NULL,
  "scope" VARCHAR(60) NOT NULL,
  "reason" TEXT,
  "status" VARCHAR(40) NOT NULL DEFAULT 'SUBMITTED',
  "processedAt" TIMESTAMPTZ(6),
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "data_deletion_requests_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "data_deletion_requests_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "data_deletion_requests_referenceNumber_key" ON "data_deletion_requests"("referenceNumber");
CREATE INDEX IF NOT EXISTS "data_deletion_requests_userId_idx" ON "data_deletion_requests"("userId");
CREATE INDEX IF NOT EXISTS "data_deletion_requests_status_idx" ON "data_deletion_requests"("status");

CREATE TABLE IF NOT EXISTS "short_stay_reason_configs" (
  "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
  "code" "ShortStayReason" NOT NULL,
  "label" VARCHAR(150) NOT NULL,
  "description" VARCHAR(300),
  "requiresExplanation" BOOLEAN NOT NULL DEFAULT false,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "short_stay_reason_configs_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "short_stay_reason_configs_code_key" ON "short_stay_reason_configs"("code");
CREATE INDEX IF NOT EXISTS "short_stay_reason_configs_isActive_sortOrder_idx" ON "short_stay_reason_configs"("isActive", "sortOrder");

CREATE TABLE IF NOT EXISTS "stay_duration_configs" (
  "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
  "code" "StayDurationPreset" NOT NULL,
  "label" VARCHAR(100) NOT NULL,
  "minNights" SMALLINT,
  "maxNights" SMALLINT,
  "isCustom" BOOLEAN NOT NULL DEFAULT false,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "stay_duration_configs_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "stay_duration_configs_code_key" ON "stay_duration_configs"("code");
CREATE INDEX IF NOT EXISTS "stay_duration_configs_isActive_sortOrder_idx" ON "stay_duration_configs"("isActive", "sortOrder");
