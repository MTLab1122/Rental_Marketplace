export type OnboardingAuditEventName =
  | 'WELCOME_VIEWED'
  | 'LANDLORD_INTENT_SELECTED'
  | 'RENTER_CATEGORY_SELECTED'
  | 'GENDER_PREFERENCE_SELECTED'
  | 'SHORT_STAY_REASON_SELECTED'
  | 'STAY_DURATION_SELECTED'
  | 'CONSENT_GRANTED'
  | 'CONSENT_WITHDRAWN'
  | 'PREFERENCES_SAVED'
  | 'PREFERENCES_DELETED'
  | 'PREFERENCES_EXPORTED';

export function createSanitizedOnboardingAuditMetadata(
  action: OnboardingAuditEventName,
  details: Record<string, string | number | boolean | null | undefined>,
) {
  const safe: Record<string, string | number | boolean> = {
    action,
    timestamp: new Date().toISOString(),
  };
  for (const [k, v] of Object.entries(details)) {
    const lower = k.toLowerCase();
    if (
      lower.includes('email') ||
      lower.includes('phone') ||
      lower.includes('cnic') ||
      lower.includes('address')
    ) {
      continue;
    }
    if (v !== undefined && v !== null) {
      safe[k] = v;
    }
  }
  return safe;
}
