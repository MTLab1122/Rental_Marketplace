'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PrimaryIntent, ShortStayReason, TenantType } from '@rental-peshawar/shared-types';
import AccessibilityNotice from '../../../../components/onboarding/AccessibilityNotice';
import ProgressIndicator from '../../../../components/onboarding/ProgressIndicator';
import StayPurposeSelector from '../../../../components/onboarding/StayPurposeSelector';
import { useOnboarding } from '../../../../lib/onboarding/personalization-context';

export default function OnboardingShortStayReasonPage() {
  const router = useRouter();
  const { draft, loading, submitIntent, updateDraft } = useOnboarding();
  const [error, setError] = useState<string | null>(null);

  const handleReasonSubmit = async ({
    reason,
    customExplanation,
  }: {
    reason: ShortStayReason;
    customExplanation?: string;
  }) => {
    setError(null);
    updateDraft({
      primaryIntent: PrimaryIntent.RENTER,
      renterCategory: TenantType.SHORT_STAY,
      shortStayReason: reason,
      customReasonExplanation: customExplanation || '',
    });

    try {
      await submitIntent({
        primaryIntent: PrimaryIntent.RENTER,
        renterCategory: TenantType.SHORT_STAY,
        shortStayReason: reason,
        customReasonExplanation:
          reason === ShortStayReason.OTHER_VALID_REASON ? customExplanation : undefined,
      });
      router.push('/onboarding/short-stay/duration');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save stay reason.');
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <ProgressIndicator
        currentStep={4}
        totalSteps={6}
        stepTitle="Short-stay reason"
        backHref="/onboarding/short-stay"
      />
      {error && (
        <p
          role="alert"
          className="text-sm font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg p-3"
        >
          {error}
        </p>
      )}
      <StayPurposeSelector
        initialReason={draft.shortStayReason}
        initialExplanation={draft.customReasonExplanation}
        onSubmit={handleReasonSubmit}
        loading={loading}
      />
      <AccessibilityNotice />
    </main>
  );
}
