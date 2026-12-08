'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  GenderAccommodationPreference,
  PrimaryIntent,
  TenantType,
} from '@rental-peshawar/shared-types';
import AccessibilityNotice from '../../../components/onboarding/AccessibilityNotice';
import GenderPreferenceSelector from '../../../components/onboarding/GenderPreferenceSelector';
import ProgressIndicator from '../../../components/onboarding/ProgressIndicator';
import { useOnboarding } from '../../../lib/onboarding/personalization-context';

export default function OnboardingProfessionalPage() {
  const router = useRouter();
  const { draft, loading, submitIntent, updateDraft } = useOnboarding();
  const [error, setError] = useState<string | null>(null);

  const handleSelectGender = async (genderPreference: GenderAccommodationPreference) => {
    setError(null);
    updateDraft({
      primaryIntent: PrimaryIntent.RENTER,
      renterCategory: TenantType.JOB_HOLDER,
      genderPreference,
    });

    try {
      await submitIntent({
        primaryIntent: PrimaryIntent.RENTER,
        renterCategory: TenantType.JOB_HOLDER,
        genderPreference,
      });
      router.push('/onboarding/preferences');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save accommodation type selection.');
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <ProgressIndicator
        currentStep={3}
        totalSteps={6}
        stepTitle="Accommodation type selection"
        backHref="/onboarding/renter"
      />
      {error && (
        <p
          role="alert"
          className="text-sm font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg p-3"
        >
          {error}
        </p>
      )}
      <GenderPreferenceSelector
        selected={draft.genderPreference}
        onSelect={handleSelectGender}
        loading={loading}
      />
      <AccessibilityNotice />
    </main>
  );
}
