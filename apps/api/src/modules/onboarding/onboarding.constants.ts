import {
  GenderAccommodationPreference,
  PrimaryIntent,
  PropertyEligibility,
  PropertyGenderPolicy,
  PropertyType,
  ShortStayReason,
  StayDurationPreset,
  TenantType,
} from '@rental-peshawar/shared-types';

export const APPROVED_CONSENT_COPY =
  'We use your preferences to show relevant rental options. You can update or delete your preferences at any time.';

export const APPROVED_HERO_COPY = {
  headline: 'Find the right place for your stay in Peshawar',
  supportingCopy:
    'Search student, family, professional, and short-stay accommodation by locality, budget, rooms, facilities, and stay duration.',
  primaryCta: 'I am looking for a place to stay',
  secondaryCta: 'I am a landlord',
} as const;

export const MAX_SHORT_STAY_NIGHTS = 90;
export const PREFERENCE_RETENTION_DAYS = 180;
export const ANONYMOUS_SESSION_TTL_DAYS = 7;

export const FORBIDDEN_SENSITIVE_FIELDS = new Set([
  'religion',
  'ethnicity',
  'caste',
  'politicalaffiliation',
  'healthrecords',
  'medicaldiagnosis',
  'disabilitydiagnosis',
  'maritalstatus',
  'familymembercnic',
  'familymembernames',
]);

export interface ShortStayReasonDefinition {
  code: ShortStayReason;
  label: string;
  description: string;
  requiresExplanation: boolean;
  isActive: boolean;
  sortOrder: number;
}

export const DEFAULT_SHORT_STAY_REASONS: ShortStayReasonDefinition[] = [
  {
    code: ShortStayReason.HOSPITAL_MEDICAL_CARE,
    label: 'Hospital treatment or medical care',
    description: 'Inpatient or outpatient medical care at Peshawar hospitals.',
    requiresExplanation: false,
    isActive: true,
    sortOrder: 1,
  },
  {
    code: ShortStayReason.MEDICAL_APPOINTMENT,
    label: 'Medical test or appointment',
    description: 'Diagnostic appointment, lab tests, or clinical consultation.',
    requiresExplanation: false,
    isActive: true,
    sortOrder: 2,
  },
  {
    code: ShortStayReason.ACADEMIC_EVENT,
    label: 'University, college, or school event',
    description: 'Convocation, orientation, or educational program visit.',
    requiresExplanation: false,
    isActive: true,
    sortOrder: 3,
  },
  {
    code: ShortStayReason.EXAM_OR_TEST,
    label: 'Exam or test',
    description: 'University entrance, board exam, or licensing examination.',
    requiresExplanation: false,
    isActive: true,
    sortOrder: 4,
  },
  {
    code: ShortStayReason.WEDDING_FAMILY_EVENT,
    label: 'Wedding or family event',
    description: 'Attending a family wedding or verified family event.',
    requiresExplanation: false,
    isActive: true,
    sortOrder: 5,
  },
  {
    code: ShortStayReason.BUSINESS_OFFICIAL_VISIT,
    label: 'Business work or official visit',
    description: 'Short-term official, government, NGO, or corporate duty.',
    requiresExplanation: false,
    isActive: true,
    sortOrder: 6,
  },
  {
    code: ShortStayReason.JOB_INTERVIEW,
    label: 'Job interview',
    description: 'Scheduled employment interview or assessment.',
    requiresExplanation: false,
    isActive: true,
    sortOrder: 7,
  },
  {
    code: ShortStayReason.CONFERENCE_TRAINING,
    label: 'Conference, seminar, or training',
    description: 'Attending a seminar, conference, or skills workshop.',
    requiresExplanation: false,
    isActive: true,
    sortOrder: 8,
  },
  {
    code: ShortStayReason.TOURISM_FAMILY_VISIT,
    label: 'Tourism or family visit',
    description: 'Visiting relatives or staying locally in Peshawar.',
    requiresExplanation: false,
    isActive: true,
    sortOrder: 9,
  },
  {
    code: ShortStayReason.OTHER_VALID_REASON,
    label: 'Other valid reason',
    description: 'Another valid stay purpose with an explicit brief explanation.',
    requiresExplanation: true,
    isActive: true,
    sortOrder: 10,
  },
];

export interface StayDurationDefinition {
  code: StayDurationPreset;
  label: string;
  minNights: number;
  maxNights: number;
  isCustom: boolean;
  isActive: boolean;
  sortOrder: number;
}

export const DEFAULT_STAY_DURATIONS: StayDurationDefinition[] = [
  {
    code: StayDurationPreset.ONE_DAY,
    label: 'One day',
    minNights: 1,
    maxNights: 1,
    isCustom: false,
    isActive: true,
    sortOrder: 1,
  },
  {
    code: StayDurationPreset.TWO_DAYS,
    label: 'Two days',
    minNights: 2,
    maxNights: 2,
    isCustom: false,
    isActive: true,
    sortOrder: 2,
  },
  {
    code: StayDurationPreset.THREE_DAYS,
    label: 'Three days',
    minNights: 3,
    maxNights: 3,
    isCustom: false,
    isActive: true,
    sortOrder: 3,
  },
  {
    code: StayDurationPreset.ONE_WEEK,
    label: 'One week',
    minNights: 7,
    maxNights: 7,
    isCustom: false,
    isActive: true,
    sortOrder: 4,
  },
  {
    code: StayDurationPreset.TWO_WEEKS,
    label: 'Two weeks',
    minNights: 14,
    maxNights: 14,
    isCustom: false,
    isActive: true,
    sortOrder: 5,
  },
  {
    code: StayDurationPreset.ONE_MONTH,
    label: 'One month',
    minNights: 30,
    maxNights: 30,
    isCustom: false,
    isActive: true,
    sortOrder: 6,
  },
  {
    code: StayDurationPreset.CUSTOM,
    label: 'Custom duration',
    minNights: 1,
    maxNights: 90,
    isCustom: true,
    isActive: true,
    sortOrder: 7,
  },
];

export const DURATION_PRESET_NIGHTS: Record<
  Exclude<StayDurationPreset, StayDurationPreset.CUSTOM>,
  number
> = {
  [StayDurationPreset.ONE_DAY]: 1,
  [StayDurationPreset.TWO_DAYS]: 2,
  [StayDurationPreset.THREE_DAYS]: 3,
  [StayDurationPreset.ONE_WEEK]: 7,
  [StayDurationPreset.TWO_WEEKS]: 14,
  [StayDurationPreset.ONE_MONTH]: 30,
};

export interface CandidatePropertyRecord {
  id: string;
  title: string;
  slug: string;
  description: string;
  eligibility: PropertyEligibility;
  propertyType: PropertyType;
  status: string;
  monthlyRentPkr: number;
  dailyRentPkr?: number | null;
  weeklyRentPkr?: number | null;
  securityDepositPkr: number;
  bedrooms: number;
  bathrooms: number;
  areaSqFt?: number | null;
  furnishing?: string | null;
  genderPolicy?: PropertyGenderPolicy | null;
  supportsShortStay: boolean;
  minStayDays?: number | null;
  maxStayDays?: number | null;
  allowedStayReasons?: string[];
  maxOccupancy?: number | null;
  isAccessible: boolean;
  petPolicy?: string | null;
  parkingAvailable: boolean;
  hasWorkspace: boolean;
  hasKitchen: boolean;
  hasLaundry: boolean;
  hasWifi: boolean;
  hasMess: boolean;
  separateEntrance: boolean;
  studyFriendly: boolean;
  familyFriendly: boolean;
  publicTransportNearby: boolean;
  addressNote?: string | null;
  isAvailable: boolean;
  isFeatured: boolean;
  createdAt: Date;
  locality: {
    id: string;
    name: string;
    slug: string;
    postalCode: string;
    isActive: boolean;
  };
  amenities: Array<{ id: string; name: string; code: string; category: string }>;
  images: Array<{
    id: string;
    url: string;
    caption?: string | null;
    isPrimary: boolean;
    sortOrder: number;
  }>;
  landlord: {
    id: string;
    name: string;
    isVerified: boolean;
    responseRatePercent?: number | null;
  };
  reviewStats?: {
    averageRating: number | null;
    totalReviews: number;
  };
  activeReportCount?: number;
  bookedDateRanges?: Array<{ startDate: string; endDate: string }>;
}

export function getRequiredPropertyEligibility(
  category?: TenantType | null,
): PropertyEligibility | undefined {
  switch (category) {
    case TenantType.STUDENT:
      return PropertyEligibility.STUDENTS_ONLY;
    case TenantType.FAMILY:
      return PropertyEligibility.FAMILIES_ONLY;
    case TenantType.JOB_HOLDER:
      return PropertyEligibility.JOB_HOLDERS_ONLY;
    case TenantType.SHORT_STAY:
      return PropertyEligibility.SHORT_STAY_ONLY;
    default:
      return undefined;
  }
}

export function assertValidPrimaryIntent(intent: unknown): PrimaryIntent {
  if (intent !== PrimaryIntent.LANDLORD && intent !== PrimaryIntent.RENTER) {
    throw new Error('Select whether you are a landlord or looking for a place to stay.');
  }
  return intent;
}

export function assertValidGenderAccommodation(preference: unknown): GenderAccommodationPreference {
  if (
    preference !== GenderAccommodationPreference.MALE_ONLY &&
    preference !== GenderAccommodationPreference.FEMALE_ONLY &&
    preference !== GenderAccommodationPreference.MIXED &&
    preference !== GenderAccommodationPreference.PREFER_NOT_TO_SAY
  ) {
    throw new Error('Select an accommodation preference.');
  }
  return preference;
}
