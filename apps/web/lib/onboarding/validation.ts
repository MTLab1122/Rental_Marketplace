import {
  GenderAccommodationPreference,
  ShortStayReason,
  StayDurationPreset,
  TenantType,
} from '@rental-peshawar/shared-types';

const PRESET_NIGHTS_MAP: Record<Exclude<StayDurationPreset, StayDurationPreset.CUSTOM>, number> = {
  [StayDurationPreset.ONE_DAY]: 1,
  [StayDurationPreset.TWO_DAYS]: 2,
  [StayDurationPreset.THREE_DAYS]: 3,
  [StayDurationPreset.ONE_WEEK]: 7,
  [StayDurationPreset.TWO_WEEKS]: 14,
  [StayDurationPreset.ONE_MONTH]: 30,
};

const ABUSIVE_OR_IRRELEVANT_REGEX =
  /\b(fuck|shit|bitch|asshole|bastard|idiot|stupid|spam|asdf|qwerty|test123|none|n\/a|na)\b/i;

export function getTodayDateIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculateNightsBetween(startDate: string, endDate: string): number | null {
  if (!startDate || !endDate) return null;
  const startMs = Date.parse(`${startDate}T00:00:00.000Z`);
  const endMs = Date.parse(`${endDate}T00:00:00.000Z`);
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) return null;
  return Math.round((endMs - startMs) / 86400000);
}

export function validateEmailAddress(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return 'Enter a valid email address.';
  }
  return null;
}

export function validatePakistaniPhone(phone: string): string | null {
  const normalized = phone.replace(/[\s-]/g, '');
  if (!/^(\+92|0)?3\d{9}$/.test(normalized)) {
    return 'Enter a valid Pakistani phone number (e.g. +923001234567 or 03001234567).';
  }
  return null;
}

export function validateStayReasonSelection(
  reason?: ShortStayReason | null,
  customExplanation?: string,
): { field?: string; message: string } | null {
  if (!reason) {
    return { field: 'shortStayReason', message: 'Select your stay reason.' };
  }
  if (reason === ShortStayReason.OTHER_VALID_REASON) {
    const trimmed = (customExplanation || '').trim();
    if (!trimmed) {
      return {
        field: 'customReasonExplanation',
        message: 'Enter a brief explanation for your stay in Peshawar.',
      };
    }
    if (trimmed.length < 10) {
      return {
        field: 'customReasonExplanation',
        message: 'Your stay reason explanation must be at least 10 characters long.',
      };
    }
    if (trimmed.length > 300) {
      return {
        field: 'customReasonExplanation',
        message: 'Your stay reason explanation cannot exceed 300 characters.',
      };
    }
    if (!/[a-zA-Z\u0600-\u06FF]{3,}/.test(trimmed)) {
      return {
        field: 'customReasonExplanation',
        message: 'Enter a clear, meaningful explanation for your stay reason.',
      };
    }
    if (ABUSIVE_OR_IRRELEVANT_REGEX.test(trimmed) || /https?:\/\//i.test(trimmed)) {
      return {
        field: 'customReasonExplanation',
        message: 'Enter a respectful, valid stay reason without links or placeholder text.',
      };
    }
  }
  return null;
}

export function validateStayDurationInput(params: {
  preset?: StayDurationPreset | null;
  startDate?: string;
  endDate?: string;
  nights?: number;
}): {
  error?: { field: string; message: string };
  resolved?: { startDate: string; endDate: string; nights: number };
} {
  if (!params.preset) {
    return { error: { field: 'stayDurationPreset', message: 'Select how long you need to stay.' } };
  }

  const today = getTodayDateIso();

  if (params.preset !== StayDurationPreset.CUSTOM) {
    const presetNights = PRESET_NIGHTS_MAP[params.preset];
    const start = params.startDate || today;
    if (Number.isNaN(Date.parse(`${start}T00:00:00.000Z`))) {
      return { error: { field: 'stayStartDate', message: 'Enter a valid start date.' } };
    }
    if (start < today) {
      return {
        error: { field: 'stayStartDate', message: 'Your start date must be today or later.' },
      };
    }
    const endIso = new Date(Date.parse(`${start}T00:00:00.000Z`) + presetNights * 86400000)
      .toISOString()
      .slice(0, 10);
    return {
      resolved: { startDate: start, endDate: endIso, nights: presetNights },
    };
  }

  if (!params.startDate) {
    return { error: { field: 'stayStartDate', message: 'Enter your check-in start date.' } };
  }
  if (!params.endDate) {
    return { error: { field: 'stayEndDate', message: 'Enter your check-out end date.' } };
  }

  const nights = calculateNightsBetween(params.startDate, params.endDate);
  if (nights === null) {
    return {
      error: { field: 'stayStartDate', message: 'Enter valid check-in and check-out dates.' },
    };
  }
  if (params.startDate < today) {
    return {
      error: { field: 'stayStartDate', message: 'Your start date must be today or later.' },
    };
  }
  if (nights <= 0) {
    return {
      error: { field: 'stayEndDate', message: 'Your end date must be after your start date.' },
    };
  }
  if (nights > 90) {
    return {
      error: {
        field: 'stayEndDate',
        message: 'Short stays cannot exceed 90 nights.',
      },
    };
  }
  if (params.nights !== undefined && params.nights !== nights) {
    return {
      error: {
        field: 'stayNights',
        message: `Number of nights must match the selected dates (${nights} nights).`,
      },
    };
  }

  return {
    resolved: { startDate: params.startDate, endDate: params.endDate, nights },
  };
}

export function validateGenderPreferenceSelection(
  category: TenantType | null | undefined,
  genderPref?: GenderAccommodationPreference | null,
): string | null {
  if (category === TenantType.JOB_HOLDER && !genderPref) {
    return 'Select which accommodation type you need.';
  }
  return null;
}

export function validatePreferenceStage(params: {
  stage: number;
  category: TenantType | null | undefined;
  consentGranted: boolean;
  preferredLocalities?: string[];
  maxMonthlyRentPkr?: number;
  maxNightlyBudgetPkr?: number;
  maxSecurityDepositPkr?: number;
  moveInDate?: string;
  occupantsCount?: number;
}): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!params.consentGranted) {
    errors['consent'] = 'Acknowledge the preference consent notice before saving preferences.';
    return errors;
  }

  if (params.stage === 1) {
    if (
      params.maxMonthlyRentPkr !== undefined &&
      (Number.isNaN(params.maxMonthlyRentPkr) ||
        params.maxMonthlyRentPkr < 1000 ||
        params.maxMonthlyRentPkr > 1000000)
    ) {
      errors['maxMonthlyRentPkr'] =
        'Enter your maximum monthly rent between PKR 1,000 and 1,000,000.';
    }
    if (
      params.maxNightlyBudgetPkr !== undefined &&
      (Number.isNaN(params.maxNightlyBudgetPkr) ||
        params.maxNightlyBudgetPkr < 500 ||
        params.maxNightlyBudgetPkr > 150000)
    ) {
      errors['maxNightlyBudgetPkr'] = 'Enter your nightly budget between PKR 500 and 150,000.';
    }
    if (
      params.maxSecurityDepositPkr !== undefined &&
      (Number.isNaN(params.maxSecurityDepositPkr) ||
        params.maxSecurityDepositPkr < 0 ||
        params.maxSecurityDepositPkr > 2000000)
    ) {
      errors['maxSecurityDepositPkr'] =
        'Enter a valid security deposit between PKR 0 and 2,000,000.';
    }
  }

  if (params.stage === 2) {
    if (params.moveInDate) {
      const today = getTodayDateIso();
      if (
        Number.isNaN(Date.parse(`${params.moveInDate}T00:00:00.000Z`)) ||
        params.moveInDate < today
      ) {
        errors['moveInDate'] = 'Enter a valid move-in date today or later.';
      }
    }
    if (
      params.occupantsCount !== undefined &&
      (Number.isNaN(params.occupantsCount) ||
        params.occupantsCount < 1 ||
        params.occupantsCount > 20)
    ) {
      errors['occupantsCount'] =
        params.category === TenantType.SHORT_STAY
          ? 'Select the number of guests between 1 and 20.'
          : 'Enter the number of occupants between 1 and 20.';
    }
  }

  return errors;
}
