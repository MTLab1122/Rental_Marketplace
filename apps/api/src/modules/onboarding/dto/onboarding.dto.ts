import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsInt,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  ConsentScope,
  GenderAccommodationPreference,
  PrimaryIntent,
  PropertyType,
  ShortStayReason,
  StayDurationPreset,
  TenantType,
} from '@rental-peshawar/shared-types';

export class OnboardingIntentDto {
  @IsEnum(PrimaryIntent, {
    message: 'Select whether you are a landlord or looking for a place to stay.',
  })
  primaryIntent!: PrimaryIntent;

  @IsOptional()
  @IsEnum(TenantType, {
    message: 'Select Student, Family, Job holder, or Short stay.',
  })
  renterCategory?: TenantType;

  @IsOptional()
  @IsEnum(GenderAccommodationPreference, {
    message: 'Select male-only, female-only, mixed, or prefer not to say.',
  })
  genderPreference?: GenderAccommodationPreference;

  @IsOptional()
  @IsEnum(ShortStayReason, {
    message: 'Select your stay reason.',
  })
  shortStayReason?: ShortStayReason;

  @IsOptional()
  @IsString()
  @MaxLength(300, {
    message: 'Stay reason explanation cannot exceed 300 characters.',
  })
  customReasonExplanation?: string;

  @IsOptional()
  @IsEnum(StayDurationPreset, {
    message: 'Select a valid stay duration.',
  })
  stayDurationPreset?: StayDurationPreset;

  @IsOptional()
  @IsString()
  stayStartDate?: string;

  @IsOptional()
  @IsString()
  stayEndDate?: string;

  @IsOptional()
  @IsInt()
  @Min(1, { message: 'Stay duration must be at least 1 night.' })
  @Max(90, { message: 'Stay duration cannot exceed 90 nights.' })
  @Type(() => Number)
  stayNights?: number;
}

export class OnboardingPreferencesDto {
  @IsBoolean({ message: 'Explicit consent acknowledgement is required.' })
  consentGranted!: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  preferredLocalities?: string[];

  @IsOptional()
  @IsNumber()
  @Min(1000, { message: 'Enter your maximum monthly rent (minimum PKR 1,000).' })
  @Max(1000000)
  @Type(() => Number)
  maxMonthlyRentPkr?: number;

  @IsOptional()
  @IsNumber()
  @Min(500, { message: 'Enter your maximum nightly budget (minimum PKR 500).' })
  @Max(150000)
  @Type(() => Number)
  maxNightlyBudgetPkr?: number;

  @IsOptional()
  @IsNumber()
  @Min(500)
  @Max(2000000)
  @Type(() => Number)
  maxTotalStayBudgetPkr?: number;

  @IsOptional()
  @IsNumber()
  @Min(0, { message: 'Security deposit cannot be negative.' })
  @Max(2000000)
  @Type(() => Number)
  maxSecurityDepositPkr?: number;

  @IsOptional()
  @IsEnum(PropertyType, { message: 'Select a valid property type.' })
  preferredPropertyType?: PropertyType;

  @IsOptional()
  @IsInt()
  @Min(1, { message: 'Minimum bedrooms must be at least 1.' })
  @Max(20)
  @Type(() => Number)
  minBedrooms?: number;

  @IsOptional()
  @IsString()
  furnishingPreference?: 'Furnished' | 'Semi-Furnished' | 'Unfurnished';

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  requiredAmenities?: string[];

  @IsOptional()
  @IsString()
  moveInDate?: string;

  @IsOptional()
  @IsNumber()
  @Min(0.5)
  @Max(30)
  @Type(() => Number)
  maxDistanceKm?: number;

  @IsOptional()
  @IsBoolean()
  requiresPublicTransport?: boolean;

  @IsOptional()
  @IsBoolean()
  requiresParking?: boolean;

  @IsOptional()
  @IsString()
  petPolicyPreference?: string;

  @IsOptional()
  @IsBoolean()
  requiresAccessibility?: boolean;

  @IsOptional()
  @IsInt()
  @Min(1, { message: 'Select the number of guests.' })
  @Max(20)
  @Type(() => Number)
  occupantsCount?: number;

  @IsOptional()
  @IsString()
  preferredContactMethod?: 'PHONE' | 'WHATSAPP' | 'IN_APP';

  @IsOptional()
  @IsObject()
  categoryDetails?: Record<string, string | number | boolean | string[]>;
}

export class OnboardingConsentDto {
  @IsEnum(ConsentScope)
  scope!: ConsentScope;

  @IsBoolean()
  granted!: boolean;

  @IsOptional()
  @IsString()
  policyText?: string;
}

export class CreateDataDeletionRequestDto {
  @IsEmail({}, { message: 'Enter a valid email address.' })
  email!: string;

  @IsString()
  scope!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}

export class UpdateStayReasonConfigDto {
  @IsOptional()
  @IsString()
  label?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateStayDurationConfigDto {
  @IsOptional()
  @IsString()
  label?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class CreateAmenityDto {
  @IsString()
  @MaxLength(100)
  name!: string;

  @IsString()
  @MaxLength(50)
  code!: string;

  @IsString()
  @MaxLength(50)
  category!: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  icon?: string;
}

export class UpdateAmenityDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  category?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  icon?: string;
}

export class UpdatePropertyTypeConfigDto {
  @IsOptional()
  @IsString()
  label?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
