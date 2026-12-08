import { BadRequestException } from '@nestjs/common';
import {
  GenderAccommodationPreference,
  PrimaryIntent,
  ShortStayReason,
  StayDurationPreset,
  TenantType,
} from '@rental-peshawar/shared-types';
import {
  DURATION_PRESET_NIGHTS,
  FORBIDDEN_SENSITIVE_FIELDS,
  MAX_SHORT_STAY_NIGHTS,
} from './onboarding.constants';
import { OnboardingIntentDto, OnboardingPreferencesDto } from './dto/onboarding.dto';

const ABUSIVE_OR_IRRELEVANT_PATTERNS = [
  /\b(fuck|shit|bitch|asshole|bastard|idiot|stupid|spam|asdf|qwerty|test123|none|n\/a|na)\b/i,
  /https?:\/\//i,
];

export function validateCustomStayReasonExplanation(explanation?: string): string {
  const trimmed = (explanation || '').trim();
  if (trimmed.length === 0) {
    throw new BadRequestException(
      'Enter a brief explanation for your stay in Peshawar when choosing Other valid reason.',
    );
  }
  if (trimmed.length < 10) {
    throw new BadRequestException(
      'Your stay reason explanation must be at least 10 characters long.',
    );
  }
  if (trimmed.length > 300) {
    throw new BadRequestException('Your stay reason explanation cannot exceed 300 characters.');
  }
  if (!/[a-zA-Z\u0600-\u06FF]{3,}/.test(trimmed)) {
    throw new BadRequestException('Enter a clear, meaningful explanation for your stay reason.');
  }
  for (const pattern of ABUSIVE_OR_IRRELEVANT_PATTERNS) {
    if (pattern.test(trimmed)) {
      throw new BadRequestException(
        'Enter a valid, respectful stay reason without links or placeholder text.',
      );
    }
  }
  return trimmed;
}

export function validateShortStayDates(params: {
  preset: StayDurationPreset;
  startDate?: string;
  endDate?: string;
  nights?: number;
}): { startDate: string; endDate: string; nights: number } {
  const todayUtc = new Date();
  const todayStr = todayUtc.toISOString().slice(0, 10);

  if (params.preset !== StayDurationPreset.CUSTOM) {
    const presetNights = DURATION_PRESET_NIGHTS[params.preset];
    if (!presetNights) {
      throw new BadRequestException('Select a valid stay duration.');
    }
    const startStr = params.startDate || todayStr;
    const startMs = Date.parse(`${startStr}T00:00:00.000Z`);
    if (Number.isNaN(startMs)) {
      throw new BadRequestException('Enter a valid start date.');
    }
    if (startStr < todayStr) {
      throw new BadRequestException('Your start date must be today or later.');
    }
    const endDateObj = new Date(startMs + presetNights * 86400000);
    return {
      startDate: startStr,
      endDate: endDateObj.toISOString().slice(0, 10),
      nights: presetNights,
    };
  }

  if (!params.startDate) {
    throw new BadRequestException('Enter your check-in start date.');
  }
  if (!params.endDate) {
    throw new BadRequestException('Enter your check-out end date.');
  }

  const startMs = Date.parse(`${params.startDate}T00:00:00.000Z`);
  const endMs = Date.parse(`${params.endDate}T00:00:00.000Z`);

  if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
    throw new BadRequestException('Enter valid check-in and check-out dates.');
  }
  if (params.startDate < todayStr) {
    throw new BadRequestException('Your start date must be today or later.');
  }
  if (endMs <= startMs) {
    throw new BadRequestException('Your end date must be after your start date.');
  }

  const calculatedNights = Math.round((endMs - startMs) / 86400000);
  if (calculatedNights < 1) {
    throw new BadRequestException('Your stay must be at least 1 night.');
  }
  if (calculatedNights > MAX_SHORT_STAY_NIGHTS) {
    throw new BadRequestException(
      `Short-stay duration cannot exceed ${MAX_SHORT_STAY_NIGHTS} nights.`,
    );
  }
  if (params.nights !== undefined && params.nights !== calculatedNights) {
    throw new BadRequestException(
      `Number of nights (${params.nights}) does not match the selected dates (${calculatedNights} nights).`,
    );
  }

  return {
    startDate: params.startDate,
    endDate: params.endDate,
    nights: calculatedNights,
  };
}

export function assertNoForbiddenSensitiveFields(payload: Record<string, unknown>): void {
  const inspect = (obj: Record<string, unknown>) => {
    for (const [key, val] of Object.entries(obj)) {
      if (FORBIDDEN_SENSITIVE_FIELDS.has(key.toLowerCase())) {
        throw new BadRequestException(
          `Sensitive personal field '${key}' is not collected by PeshawarRent.`,
        );
      }
      if (val && typeof val === 'object' && !Array.isArray(val)) {
        inspect(val as Record<string, unknown>);
      }
    }
  };
  inspect(payload);
}

export function validateOnboardingIntent(dto: OnboardingIntentDto): {
  normalizedExplanation?: string;
  normalizedDates?: { startDate: string; endDate: string; nights: number };
} {
  if (dto.primaryIntent === PrimaryIntent.LANDLORD) {
    return {};
  }

  if (!dto.renterCategory) {
    throw new BadRequestException('Select your accommodation category before continuing.');
  }

  if (dto.renterCategory === TenantType.JOB_HOLDER && !dto.genderPreference) {
    throw new BadRequestException(
      'Select which accommodation type you need (male-only, female-only, mixed, or prefer not to say).',
    );
  }

  if (dto.renterCategory !== TenantType.SHORT_STAY) {
    return {};
  }

  if (!dto.shortStayReason) {
    throw new BadRequestException('Select your stay reason.');
  }

  let normalizedExplanation: string | undefined;
  if (dto.shortStayReason === ShortStayReason.OTHER_VALID_REASON) {
    normalizedExplanation = validateCustomStayReasonExplanation(dto.customReasonExplanation);
  }

  let normalizedDates: { startDate: string; endDate: string; nights: number } | undefined;
  if (dto.stayDurationPreset) {
    normalizedDates = validateShortStayDates({
      preset: dto.stayDurationPreset,
      startDate: dto.stayStartDate,
      endDate: dto.stayEndDate,
      nights: dto.stayNights,
    });
  }

  return { normalizedExplanation, normalizedDates };
}

export function validateOnboardingPreferences(
  dto: OnboardingPreferencesDto,
  category?: TenantType | null,
): void {
  assertNoForbiddenSensitiveFields(dto as unknown as Record<string, unknown>);

  const hasOptionalPreferences = Boolean(
    (dto.preferredLocalities && dto.preferredLocalities.length > 0) ||
    dto.maxMonthlyRentPkr !== undefined ||
    dto.maxNightlyBudgetPkr !== undefined ||
    dto.maxTotalStayBudgetPkr !== undefined ||
    dto.maxSecurityDepositPkr !== undefined ||
    dto.preferredPropertyType ||
    dto.minBedrooms !== undefined ||
    dto.furnishingPreference ||
    (dto.requiredAmenities && dto.requiredAmenities.length > 0) ||
    dto.moveInDate ||
    dto.maxDistanceKm !== undefined ||
    dto.requiresPublicTransport !== undefined ||
    dto.requiresParking !== undefined ||
    dto.petPolicyPreference ||
    dto.requiresAccessibility !== undefined ||
    dto.occupantsCount !== undefined ||
    dto.preferredContactMethod ||
    (dto.categoryDetails && Object.keys(dto.categoryDetails).length > 0),
  );

  if (hasOptionalPreferences && !dto.consentGranted) {
    throw new BadRequestException(
      'Consent is required before saving optional personalization preferences.',
    );
  }

  if (dto.moveInDate) {
    const todayStr = new Date().toISOString().slice(0, 10);
    if (Number.isNaN(Date.parse(`${dto.moveInDate}T00:00:00.000Z`))) {
      throw new BadRequestException('Enter a valid move-in date.');
    }
    if (dto.moveInDate < todayStr) {
      throw new BadRequestException('Enter a valid move-in date today or in the future.');
    }
  }

  if (
    dto.maxMonthlyRentPkr !== undefined &&
    (dto.maxMonthlyRentPkr < 1000 || dto.maxMonthlyRentPkr > 1000000)
  ) {
    throw new BadRequestException(
      'Enter your maximum monthly rent between PKR 1,000 and 1,000,000.',
    );
  }

  if (
    dto.maxNightlyBudgetPkr !== undefined &&
    (dto.maxNightlyBudgetPkr < 500 || dto.maxNightlyBudgetPkr > 150000)
  ) {
    throw new BadRequestException('Enter a nightly budget between PKR 500 and 150,000.');
  }

  if (
    dto.maxSecurityDepositPkr !== undefined &&
    (dto.maxSecurityDepositPkr < 0 || dto.maxSecurityDepositPkr > 2000000)
  ) {
    throw new BadRequestException('Enter a valid security deposit between PKR 0 and 2,000,000.');
  }

  if (dto.occupantsCount !== undefined && (dto.occupantsCount < 1 || dto.occupantsCount > 20)) {
    throw new BadRequestException(
      category === TenantType.SHORT_STAY
        ? 'Select the number of guests between 1 and 20.'
        : 'Enter the number of occupants between 1 and 20.',
    );
  }
}

export function isGenderPolicyCompatible(
  preference: GenderAccommodationPreference | null | undefined,
  policy: string | null | undefined,
): boolean {
  if (!preference) return true;
  if (preference === GenderAccommodationPreference.MALE_ONLY) {
    return policy === 'MALE_ONLY';
  }
  if (preference === GenderAccommodationPreference.FEMALE_ONLY) {
    return policy === 'FEMALE_ONLY';
  }
  if (preference === GenderAccommodationPreference.MIXED) {
    return policy === 'MIXED';
  }
  // PREFER_NOT_TO_SAY never violates MALE_ONLY or FEMALE_ONLY policies
  return policy === 'MIXED' || !policy;
}
