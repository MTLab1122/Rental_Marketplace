import {
  GenderAccommodationPreference,
  PrimaryIntent,
  PropertyType,
  ShortStayReason,
  StayDurationPreset,
  TenantType,
} from '@rental-peshawar/shared-types';
import { PESHAWAR_LOCALITIES_CONFIG } from '@rental-peshawar/config';

export const ONBOARDING_HERO_COPY = {
  headline: 'Find the right place for your stay in Peshawar',
  supportingCopy:
    'Search student, family, professional, and short-stay accommodation by locality, budget, rooms, facilities, and stay duration.',
  primaryCta: 'I am looking for a place to stay',
  secondaryCta: 'I am a landlord',
} as const;

export const ONBOARDING_CONSENT_COPY =
  'We use your preferences to show relevant rental options. You can update or delete your preferences at any time.';

export const PESHAWAR_ONBOARDING_LOCALITIES = PESHAWAR_LOCALITIES_CONFIG.map((loc) => ({
  id: `loc-${loc.slug}`,
  name: loc.name,
  slug: loc.slug,
  postalCode: loc.postalCode,
}));

export const RENTER_CATEGORY_OPTIONS = [
  {
    value: TenantType.STUDENT,
    title: 'Student',
    description: 'Hostels, shared rooms, single rooms, and student apartments near universities.',
    helperText: 'Shows strictly student-eligible properties.',
    href: '/onboarding/student',
  },
  {
    value: TenantType.FAMILY,
    title: 'Family',
    description: 'Houses, upper/lower portions, and apartments strictly for verified families.',
    helperText: 'Shows strictly family-eligible properties.',
    href: '/onboarding/family',
  },
  {
    value: TenantType.JOB_HOLDER,
    title: 'Job holder or working professional',
    description: 'Rooms, flats, and co-living spaces matched to your accommodation policy.',
    helperText: 'Allows choosing male-only, female-only, mixed, or prefer not to say.',
    href: '/onboarding/professional',
  },
  {
    value: TenantType.SHORT_STAY,
    title: 'Short stay',
    description:
      'Temporary accommodation in Peshawar from 1 night up to 90 nights for a valid stay reason.',
    helperText: 'Requires your stay purpose and check-in/check-out dates.',
    href: '/onboarding/short-stay',
  },
] as const;

export const GENDER_ACCOMMODATION_OPTIONS = [
  {
    value: GenderAccommodationPreference.MALE_ONLY,
    label: 'Male-only accommodation',
    description: 'Show residences reserved strictly for male working professionals.',
  },
  {
    value: GenderAccommodationPreference.FEMALE_ONLY,
    label: 'Female-only accommodation',
    description: 'Show residences reserved strictly for female working professionals.',
  },
  {
    value: GenderAccommodationPreference.MIXED,
    label: 'Mixed or shared accommodation',
    description: 'Show shared or co-living professional wings open to any gender.',
  },
  {
    value: GenderAccommodationPreference.PREFER_NOT_TO_SAY,
    label: 'Prefer not to say',
    description:
      'Show mixed/general professional accommodations without single-gender restrictions.',
  },
] as const;

export const SHORT_STAY_REASON_OPTIONS = [
  {
    value: ShortStayReason.HOSPITAL_MEDICAL_CARE,
    label: 'Hospital treatment or medical care',
    description:
      'Inpatient or outpatient medical care at Peshawar hospitals (e.g., KTH, HMC, LRH, RMI).',
    requiresExplanation: false,
  },
  {
    value: ShortStayReason.MEDICAL_APPOINTMENT,
    label: 'Medical test or appointment',
    description: 'Scheduled diagnostic test, imaging, or specialist follow-up.',
    requiresExplanation: false,
  },
  {
    value: ShortStayReason.ACADEMIC_EVENT,
    label: 'University, college, or school event',
    description: 'Convocation, seminar, admission counseling, or campus event.',
    requiresExplanation: false,
  },
  {
    value: ShortStayReason.EXAM_OR_TEST,
    label: 'Exam or test',
    description: 'ETEA, MDCAT, CSS/PMS, or university semester/entry examinations.',
    requiresExplanation: false,
  },
  {
    value: ShortStayReason.WEDDING_FAMILY_EVENT,
    label: 'Wedding or family event',
    description: 'Attending a family ceremony or verified family occasion in Peshawar.',
    requiresExplanation: false,
  },
  {
    value: ShortStayReason.BUSINESS_OFFICIAL_VISIT,
    label: 'Business work or official visit',
    description: 'Official government, corporate, NGO, or project assignment.',
    requiresExplanation: false,
  },
  {
    value: ShortStayReason.JOB_INTERVIEW,
    label: 'Job interview',
    description: 'In-person hiring assessment or employment interview.',
    requiresExplanation: false,
  },
  {
    value: ShortStayReason.CONFERENCE_TRAINING,
    label: 'Conference, seminar, or training',
    description: 'Professional workshop, technical training, or academic symposium.',
    requiresExplanation: false,
  },
  {
    value: ShortStayReason.TOURISM_FAMILY_VISIT,
    label: 'Tourism or family visit',
    description: 'Visiting relatives or staying locally in Peshawar.',
    requiresExplanation: false,
  },
  {
    value: ShortStayReason.OTHER_VALID_REASON,
    label: 'Other valid reason',
    description: 'Provide a clear brief explanation of your valid stay purpose in Peshawar.',
    requiresExplanation: true,
  },
] as const;

export const STAY_DURATION_OPTIONS = [
  { value: StayDurationPreset.ONE_DAY, label: 'One day', nights: 1, helper: '1 night stay' },
  { value: StayDurationPreset.TWO_DAYS, label: 'Two days', nights: 2, helper: '2 nights stay' },
  { value: StayDurationPreset.THREE_DAYS, label: 'Three days', nights: 3, helper: '3 nights stay' },
  { value: StayDurationPreset.ONE_WEEK, label: 'One week', nights: 7, helper: '7 nights stay' },
  { value: StayDurationPreset.TWO_WEEKS, label: 'Two weeks', nights: 14, helper: '14 nights stay' },
  { value: StayDurationPreset.ONE_MONTH, label: 'One month', nights: 30, helper: '30 nights stay' },
  {
    value: StayDurationPreset.CUSTOM,
    label: 'Custom duration',
    nights: null,
    helper: 'Choose start date, end date & nights (1–90)',
  },
] as const;

export const AMENITY_OPTIONS = [
  { code: 'HIGH_SPEED_WIFI', label: 'High-Speed Wi-Fi' },
  { code: 'BACKUP_POWER', label: 'Backup Generator / UPS' },
  { code: 'CAR_PARKING', label: 'Dedicated Parking' },
  { code: 'KITCHEN_GAS', label: 'Kitchen / Cooking Facility' },
  { code: 'LAUNDRY', label: 'Laundry Facility' },
  { code: 'SECURITY_CCTV', label: '24/7 Security & CCTV' },
  { code: 'WORKSPACE', label: 'Dedicated Workspace / Desk' },
  { code: 'MESS', label: 'Mess / Meal Facility' },
] as const;

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  [PropertyType.SINGLE_ROOM]: 'Single room',
  [PropertyType.SHARED_ROOM]: 'Shared room',
  [PropertyType.HOSTEL]: 'Hostel bed / room',
  [PropertyType.PORTION]: 'Upper or lower portion',
  [PropertyType.APARTMENT]: 'Apartment / flat',
  [PropertyType.HOUSE]: 'Independent house',
  [PropertyType.RESIDENTIAL_UNIT]: 'Residential unit',
};

export interface CategorySpecificFieldDef {
  key: string;
  label: string;
  helperText: string;
  example?: string;
  type: 'text' | 'number' | 'select' | 'boolean';
  options?: Array<{ value: string; label: string }>;
  stage: 'location_budget' | 'property_occupancy' | 'category_specific' | 'amenities_contact';
}

export const CATEGORY_SPECIFIC_FIELDS: Record<TenantType, CategorySpecificFieldDef[]> = {
  [TenantType.STUDENT]: [
    {
      key: 'institutionName',
      label: 'University, college, or institute',
      helperText: 'Helps prioritize listings near your campus.',
      example: 'e.g. University of Peshawar, UET Peshawar, KMC',
      type: 'text',
      stage: 'category_specific',
    },
    {
      key: 'studentStatus',
      label: 'Student status',
      helperText: 'Select your current academic enrollment status.',
      type: 'select',
      options: [
        { value: 'FULL_TIME', label: 'Full-time enrolled' },
        { value: 'PART_TIME', label: 'Part-time / evening' },
        { value: 'APPLICANT', label: 'Incoming / admission candidate' },
      ],
      stage: 'category_specific',
    },
    {
      key: 'studyLevel',
      label: 'Study level',
      helperText: 'Optional academic level.',
      type: 'select',
      options: [
        { value: 'INTERMEDIATE', label: 'Intermediate / FSc' },
        { value: 'UNDERGRADUATE', label: 'Undergraduate (BS / MBBS)' },
        { value: 'POSTGRADUATE', label: 'Postgraduate / MS / PhD' },
      ],
      stage: 'category_specific',
    },
    {
      key: 'studyFriendlyRequired',
      label: 'Quiet study-friendly environment',
      helperText: 'Prioritize hostels and rooms designated as quiet study zones.',
      type: 'boolean',
      stage: 'category_specific',
    },
    {
      key: 'messRequired',
      label: 'Mess or food facility required',
      helperText: 'Show student properties offering hygienic daily meals.',
      type: 'boolean',
      stage: 'category_specific',
    },
    {
      key: 'laundryRequired',
      label: 'Laundry facility required',
      helperText: 'Require washing or laundry service on premises.',
      type: 'boolean',
      stage: 'category_specific',
    },
    {
      key: 'guestPolicyPreference',
      label: 'Guest policy preference',
      helperText: 'Select your preferred visitor policy.',
      type: 'select',
      options: [
        { value: 'RESTRICTED', label: 'Strict quiet / no overnight guests' },
        { value: 'DAYTIME_FAMILY', label: 'Daytime family visitors allowed' },
        { value: 'FLEXIBLE', label: 'Flexible guest policy' },
      ],
      stage: 'category_specific',
    },
    {
      key: 'curfewPreference',
      label: 'Curfew preference',
      helperText: 'Optional hostel gate timing preference.',
      type: 'select',
      options: [
        { value: 'STANDARD_GATE', label: 'Standard hostel curfew (10–11 PM)' },
        { value: 'EXTENDED_24_7', label: '24/7 biometric / key access' },
      ],
      stage: 'category_specific',
    },
    {
      key: 'genderSpecificStudentPref',
      label: 'Gender-specific student hostel preference',
      helperText: 'Optional boys-only or girls-only hostel preference.',
      type: 'select',
      options: [
        { value: 'MALE_ONLY', label: 'Male-only student hostel' },
        { value: 'FEMALE_ONLY', label: 'Female-only student hostel' },
        { value: 'PREFER_NOT_TO_SAY', label: 'Prefer not to say' },
      ],
      stage: 'category_specific',
    },
    {
      key: 'roommatePreference',
      label: 'Roommate preference',
      helperText: 'Optional single occupancy vs shared room.',
      type: 'select',
      options: [
        { value: 'SOLO', label: 'Private single room (no roommate)' },
        { value: 'TWO_SHARING', label: '2-bed sharing' },
        { value: 'MULTI_SHARING', label: '3+ bed hostel sharing' },
      ],
      stage: 'category_specific',
    },
  ],
  [TenantType.FAMILY]: [
    {
      key: 'familyAdultsCount',
      label: 'Number of adults',
      helperText: 'Helps verify bedroom and occupancy suitability.',
      example: 'e.g. 2',
      type: 'number',
      stage: 'property_occupancy',
    },
    {
      key: 'familyChildrenCount',
      label: 'Number of children',
      helperText: 'Optional count of children in the household.',
      example: 'e.g. 2',
      type: 'number',
      stage: 'property_occupancy',
    },
    {
      key: 'portionLevelPreference',
      label: 'Preferred house / floor layout',
      helperText: 'Optional preference for ground floor, upper portion, or full house.',
      type: 'select',
      options: [
        { value: 'GROUND_FLOOR', label: 'Ground floor / lower portion' },
        { value: 'UPPER_PORTION', label: 'Upper portion' },
        { value: 'FULL_HOUSE', label: 'Independent full house' },
        { value: 'APARTMENT', label: 'Family apartment' },
      ],
      stage: 'category_specific',
    },
    {
      key: 'schoolOrWorkplaceArea',
      label: 'School or workplace proximity',
      helperText: 'Optional Peshawar sector or landmark near school/work.',
      example: 'e.g. Hayatabad Phase 3, Beaconhouse Warsak Road',
      type: 'text',
      stage: 'category_specific',
    },
    {
      key: 'separateEntranceRequired',
      label: 'Separate entrance gate required',
      helperText: 'Prioritize independent portions and houses with private entry.',
      type: 'boolean',
      stage: 'category_specific',
    },
    {
      key: 'kitchenRequired',
      label: 'Dedicated kitchen required',
      helperText: 'Require a private kitchen with gas/utility access.',
      type: 'boolean',
      stage: 'category_specific',
    },
    {
      key: 'laundryRequired',
      label: 'Laundry space / utility area required',
      helperText: 'Optional washing and laundry area requirement.',
      type: 'boolean',
      stage: 'category_specific',
    },
    {
      key: 'familyFriendlyRequired',
      label: 'Strict family-only neighborhood required',
      helperText: 'Ensure neighbors and building rules are strictly family-only.',
      type: 'boolean',
      stage: 'category_specific',
    },
  ],
  [TenantType.JOB_HOLDER]: [
    {
      key: 'workplaceLocation',
      label: 'Workplace or office area',
      helperText: 'Optional area or corridor where you work in Peshawar.',
      example: 'e.g. Saddar Road, Hayatabad Industrial Estate, Cantt',
      type: 'text',
      stage: 'category_specific',
    },
    {
      key: 'jobType',
      label: 'Employment sector / job type',
      helperText: 'Optional work category (never used for discrimination).',
      type: 'select',
      options: [
        { value: 'PRIVATE_CORPORATE', label: 'Corporate / IT / Banking' },
        { value: 'HEALTHCARE', label: 'Doctor / Healthcare' },
        { value: 'EDUCATION', label: 'Faculty / Teaching' },
        { value: 'GOVERNMENT_NGO', label: 'Government / NGO' },
        { value: 'REMOTE_FREELANCE', label: 'Remote / Hybrid' },
      ],
      stage: 'category_specific',
    },
    {
      key: 'workSchedule',
      label: 'Work schedule',
      helperText: 'Optional shift schedule for quiet-hour matching.',
      type: 'select',
      options: [
        { value: 'DAY_SHIFT', label: 'Standard daytime hours' },
        { value: 'NIGHT_SHIFT', label: 'Evening / night / hospital shifts' },
        { value: 'HYBRID', label: 'Flexible / remote hours' },
      ],
      stage: 'category_specific',
    },
    {
      key: 'workspaceRequired',
      label: 'Dedicated work desk / quiet workspace required',
      helperText: 'Prioritize rooms and apartments equipped with a desk.',
      type: 'boolean',
      stage: 'category_specific',
    },
    {
      key: 'internetRequired',
      label: 'High-speed fiber internet required',
      helperText: 'Require reliable broadband Wi-Fi.',
      type: 'boolean',
      stage: 'category_specific',
    },
    {
      key: 'cookingFacilityRequired',
      label: 'Cooking / kitchen access required',
      helperText: 'Require private or shared kitchen access.',
      type: 'boolean',
      stage: 'category_specific',
    },
    {
      key: 'laundryRequired',
      label: 'Laundry facility required',
      helperText: 'Require on-site washing or laundry service.',
      type: 'boolean',
      stage: 'category_specific',
    },
    {
      key: 'guestPolicyPreference',
      label: 'Guest policy preference',
      helperText: 'Optional guest visitor rule.',
      type: 'select',
      options: [
        { value: 'DAYTIME_ONLY', label: 'Daytime visitors only' },
        { value: 'NO_OVERNIGHT_GUESTS', label: 'No overnight guests' },
        { value: 'FLEXIBLE', label: 'Flexible' },
      ],
      stage: 'category_specific',
    },
  ],
  [TenantType.SHORT_STAY]: [
    {
      key: 'adultsCount',
      label: 'Number of adults',
      helperText: 'Number of adult guests staying.',
      example: 'e.g. 2',
      type: 'number',
      stage: 'property_occupancy',
    },
    {
      key: 'childrenCount',
      label: 'Number of children',
      helperText: 'Optional number of children accompanying the stay.',
      example: 'e.g. 1',
      type: 'number',
      stage: 'property_occupancy',
    },
    {
      key: 'roomsRequired',
      label: 'Number of rooms required',
      helperText: 'Minimum sleeping rooms needed for your group.',
      example: 'e.g. 1',
      type: 'number',
      stage: 'property_occupancy',
    },
    {
      key: 'destinationVenue',
      label: 'Hospital, university, workplace, or event venue',
      helperText: 'Helps highlight stays closest to your Peshawar destination.',
      example: 'e.g. Hayatabad Medical Complex, UET Peshawar, Peshawar Cantt',
      type: 'text',
      stage: 'category_specific',
    },
    {
      key: 'familyFriendlyRequired',
      label: 'Family-friendly short stay required',
      helperText: 'Show short-stay listings verified for families.',
      type: 'boolean',
      stage: 'category_specific',
    },
    {
      key: 'shortStayGenderPolicy',
      label: 'Gender-specific short-stay preference',
      helperText: 'Optional accommodation preference for solo travelers.',
      type: 'select',
      options: [
        { value: 'MALE_ONLY', label: 'Male-only' },
        { value: 'FEMALE_ONLY', label: 'Female-only' },
        { value: 'FAMILY_ONLY', label: 'Family-only' },
        { value: 'MIXED', label: 'No specific restriction' },
      ],
      stage: 'category_specific',
    },
    {
      key: 'guestPolicyPreference',
      label: 'Guest policy requirement',
      helperText: 'Optional rule regarding external visitors during your short stay.',
      type: 'select',
      options: [
        { value: 'REGISTERED_ONLY', label: 'Registered guests only' },
        { value: 'DAYTIME_FAMILY', label: 'Daytime family visitors permitted' },
        { value: 'FLEXIBLE', label: 'Flexible guest policy' },
      ],
      stage: 'category_specific',
    },
    {
      key: 'checkInTime',
      label: 'Preferred check-in time',
      helperText: 'Optional arrival window in PKT.',
      example: 'e.g. 14:00',
      type: 'text',
      stage: 'category_specific',
    },
    {
      key: 'checkOutTime',
      label: 'Preferred check-out time',
      helperText: 'Optional departure window in PKT.',
      example: 'e.g. 11:00',
      type: 'text',
      stage: 'category_specific',
    },
  ],
};

export function getIntentLabel(intent?: PrimaryIntent | null): string {
  if (intent === PrimaryIntent.LANDLORD) return 'Landlord listing a property';
  if (intent === PrimaryIntent.RENTER) return 'Looking for a place to stay';
  return 'Not selected';
}

export function getCategoryLabel(cat?: TenantType | null): string {
  switch (cat) {
    case TenantType.STUDENT:
      return 'Student';
    case TenantType.FAMILY:
      return 'Family';
    case TenantType.JOB_HOLDER:
      return 'Job holder or working professional';
    case TenantType.SHORT_STAY:
      return 'Short stay';
    default:
      return 'Not selected';
  }
}
