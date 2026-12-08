'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PreferenceHistoryItemDto } from '@rental-peshawar/shared-types';
import AccessibilityNotice from '../../../components/onboarding/AccessibilityNotice';
import PreferenceReview from '../../../components/onboarding/PreferenceReview';
import ProgressIndicator from '../../../components/onboarding/ProgressIndicator';
import { useAuth } from '../../../lib/auth-context';
import { useOnboarding } from '../../../lib/onboarding/personalization-context';
import {
  exportOnboardingPreferences,
  fetchOnboardingPreferenceHistory,
} from '../../../lib/onboarding/privacy';

export default function OnboardingReviewPage() {
  const router = useRouter();
  const { token } = useAuth();
  const { draft, loading, resetAllPreferences, setConsentStatus } = useOnboarding();
  const [history, setHistory] = useState<PreferenceHistoryItemDto[]>([]);

  useEffect(() => {
    fetchOnboardingPreferenceHistory(token)
      .then((rows) => setHistory(rows))
      .catch(() => setHistory([]));
  }, [token, draft.consentGranted]);

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <ProgressIndicator
        currentStep={6}
        totalSteps={6}
        stepTitle="Review and manage preferences"
        backHref="/onboarding/preferences"
      />
      <PreferenceReview
        draft={draft}
        history={history}
        onResetAll={async () => {
          await resetAllPreferences();
          setHistory([]);
        }}
        onWithdrawConsent={async () => {
          await setConsentStatus(false);
          setHistory([]);
        }}
        onExportJson={() => exportOnboardingPreferences(token)}
        onContinueToMatches={() => router.push('/onboarding/complete')}
        loading={loading}
      />
      <AccessibilityNotice />
    </main>
  );
}
