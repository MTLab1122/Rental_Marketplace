import {
  OnboardingConsentRequestDto,
  OnboardingIntentRequestDto,
  OnboardingPreferencesRequestDto,
  OnboardingSessionStateDto,
  PreferenceHistoryItemDto,
  RecommendationItemDto,
} from '@rental-peshawar/shared-types';

const rawApiBase =
  process.env['NEXT_PUBLIC_API_URL']?.replace(/\/api\/v1\/?$/, '') || 'http://localhost:4000';
const API_BASE_URL = typeof window !== 'undefined' ? '/api/v1' : `${rawApiBase}/api/v1`;

async function onboardingFetch<T>(
  endpoint: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const detailMsg = Array.isArray(json?.error?.details) && json.error.details[0]?.message;
    throw new Error(
      detailMsg ||
        json?.error?.message ||
        json?.message ||
        'Unable to complete onboarding request.',
    );
  }
  return (json?.data !== undefined ? json.data : json) as T;
}

export async function fetchOnboardingConfig() {
  return onboardingFetch<{
    consentCopy: string;
    localities: Array<{ id: string; name: string; slug: string; postalCode: string }>;
    stayReasons: Array<{
      code: string;
      label: string;
      description: string;
      requiresExplanation: boolean;
    }>;
    stayDurations: Array<{
      code: string;
      label: string;
      minNights: number;
      maxNights: number;
      isCustom: boolean;
    }>;
  }>('/onboarding/config', { method: 'GET' });
}

export async function fetchOnboardingSession(
  token?: string | null,
): Promise<OnboardingSessionStateDto> {
  return onboardingFetch<OnboardingSessionStateDto>(
    '/onboarding/session',
    { method: 'GET' },
    token,
  );
}

export async function saveOnboardingIntent(
  payload: OnboardingIntentRequestDto,
  token?: string | null,
): Promise<OnboardingSessionStateDto> {
  return onboardingFetch<OnboardingSessionStateDto>(
    '/onboarding/intent',
    { method: 'POST', body: JSON.stringify(payload) },
    token,
  );
}

export async function saveOnboardingPreferences(
  payload: OnboardingPreferencesRequestDto,
  token?: string | null,
): Promise<OnboardingSessionStateDto> {
  return onboardingFetch<OnboardingSessionStateDto>(
    '/onboarding/preferences',
    { method: 'PUT', body: JSON.stringify(payload) },
    token,
  );
}

export async function deleteOnboardingPreferences(
  token?: string | null,
): Promise<{ deleted: boolean }> {
  return onboardingFetch<{ deleted: boolean }>(
    '/onboarding/preferences',
    { method: 'DELETE' },
    token,
  );
}

export async function updateOnboardingConsent(
  payload: OnboardingConsentRequestDto,
  token?: string | null,
) {
  return onboardingFetch(
    '/onboarding/consent',
    { method: 'POST', body: JSON.stringify(payload) },
    token,
  );
}

export async function exportOnboardingPreferences(token?: string | null) {
  return onboardingFetch<{
    exportedAt: string;
    retentionPolicyDays: number;
    onboarding: OnboardingSessionStateDto;
    history: PreferenceHistoryItemDto[];
  }>('/onboarding/preferences/export', { method: 'GET' }, token);
}

export async function fetchOnboardingPreferenceHistory(
  token?: string | null,
): Promise<PreferenceHistoryItemDto[]> {
  return onboardingFetch<PreferenceHistoryItemDto[]>(
    '/onboarding/preferences/history',
    { method: 'GET' },
    token,
  );
}

export async function fetchOnboardingRecommendations(
  options: { limit?: number; broadenFilters?: boolean } = {},
  token?: string | null,
): Promise<{ items: RecommendationItemDto[]; requiresOnboarding: boolean }> {
  const params = new URLSearchParams();
  if (options.limit) params.set('limit', String(options.limit));
  if (options.broadenFilters) params.set('broadenFilters', 'true');
  const qs = params.toString();
  return onboardingFetch<{ items: RecommendationItemDto[]; requiresOnboarding: boolean }>(
    `/onboarding/recommendations${qs ? `?${qs}` : ''}`,
    { method: 'GET' },
    token,
  );
}

export async function submitPrivacyDeletionRequest(
  payload: { email: string; scope: string; reason?: string },
  token?: string | null,
) {
  return onboardingFetch<{
    id: string;
    referenceNumber: string;
    status: string;
    createdAt: string;
  }>('/privacy/deletion-requests', { method: 'POST', body: JSON.stringify(payload) }, token);
}
