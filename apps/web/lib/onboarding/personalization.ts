import {
  GenderAccommodationPreference,
  OnboardingSessionStateDto,
  PrimaryIntent,
  ShortStayReason,
  StayDurationPreset,
  TenantType,
} from '@rental-peshawar/shared-types';

export interface OnboardingDraftState {
  primaryIntent: PrimaryIntent | null;
  renterCategory: TenantType | null;
  genderPreference: GenderAccommodationPreference | null;
  shortStayReason: ShortStayReason | null;
  customReasonExplanation: string;
  stayDurationPreset: StayDurationPreset | null;
  stayStartDate: string;
  stayEndDate: string;
  stayNights: number | null;
  consentGranted: boolean;
  preferredLocalities: string[];
  maxMonthlyRentPkr?: number;
  maxNightlyBudgetPkr?: number;
  maxTotalStayBudgetPkr?: number;
  maxSecurityDepositPkr?: number;
  preferredPropertyType?: string;
  minBedrooms?: number;
  furnishingPreference?: 'Furnished' | 'Semi-Furnished' | 'Unfurnished';
  requiredAmenities: string[];
  moveInDate?: string;
  maxDistanceKm?: number;
  requiresPublicTransport?: boolean;
  requiresParking?: boolean;
  petPolicyPreference?: string;
  requiresAccessibility?: boolean;
  occupantsCount?: number;
  preferredContactMethod?: 'PHONE' | 'WHATSAPP' | 'IN_APP';
  categoryDetails: Record<string, string | number | boolean | string[]>;
}

export function createInitialOnboardingDraft(): OnboardingDraftState {
  return {
    primaryIntent: null,
    renterCategory: null,
    genderPreference: null,
    shortStayReason: null,
    customReasonExplanation: '',
    stayDurationPreset: null,
    stayStartDate: '',
    stayEndDate: '',
    stayNights: null,
    consentGranted: false,
    preferredLocalities: [],
    requiredAmenities: [],
    categoryDetails: {},
  };
}

export function hydrateDraftFromServerState(
  state: OnboardingSessionStateDto | null,
): OnboardingDraftState {
  const base = createInitialOnboardingDraft();
  if (!state) return base;
  return {
    ...base,
    primaryIntent: (state.primaryIntent as PrimaryIntent) || null,
    renterCategory: (state.renterCategory as TenantType) || null,
    genderPreference: (state.genderPreference as GenderAccommodationPreference) || null,
    shortStayReason: (state.shortStayReason as ShortStayReason) || null,
    customReasonExplanation: state.customReasonExplanation || '',
    stayDurationPreset: (state.stayDurationPreset as StayDurationPreset) || null,
    stayStartDate: state.stayStartDate || '',
    stayEndDate: state.stayEndDate || '',
    stayNights: state.stayNights ?? null,
    consentGranted: Boolean(state.consentGranted),
    preferredLocalities: state.preferences?.preferredLocalities || [],
    maxMonthlyRentPkr: state.preferences?.maxMonthlyRentPkr,
    maxNightlyBudgetPkr: state.preferences?.maxNightlyBudgetPkr,
    maxTotalStayBudgetPkr: state.preferences?.maxTotalStayBudgetPkr,
    maxSecurityDepositPkr: state.preferences?.maxSecurityDepositPkr,
    preferredPropertyType: state.preferences?.preferredPropertyType,
    minBedrooms: state.preferences?.minBedrooms,
    furnishingPreference: state.preferences?.furnishingPreference,
    requiredAmenities: state.preferences?.requiredAmenities || [],
    moveInDate: state.preferences?.moveInDate,
    maxDistanceKm: state.preferences?.maxDistanceKm,
    requiresPublicTransport: state.preferences?.requiresPublicTransport,
    requiresParking: state.preferences?.requiresParking,
    petPolicyPreference: state.preferences?.petPolicyPreference,
    requiresAccessibility: state.preferences?.requiresAccessibility,
    occupantsCount: state.preferences?.occupantsCount,
    preferredContactMethod: state.preferences?.preferredContactMethod,
    categoryDetails: state.preferences?.categoryDetails || {},
  };
}

export function hasCompletedIntentSelection(draft: OnboardingDraftState): boolean {
  if (draft.primaryIntent === PrimaryIntent.LANDLORD) return true;
  if (draft.primaryIntent !== PrimaryIntent.RENTER || !draft.renterCategory) return false;
  if (draft.renterCategory === TenantType.JOB_HOLDER && !draft.genderPreference) return false;
  if (
    draft.renterCategory === TenantType.SHORT_STAY &&
    (!draft.shortStayReason || !draft.stayDurationPreset)
  ) {
    return false;
  }
  return true;
}
