'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PrimaryIntent, TenantType } from '@rental-peshawar/shared-types';
import AccessibilityNotice from '../../../components/onboarding/AccessibilityNotice';
import ProgressIndicator from '../../../components/onboarding/ProgressIndicator';
import RenterCategorySelector from '../../../components/onboarding/RenterCategorySelector';
import { useOnboarding } from '../../../lib/onboarding/personalization-context';

export default function OnboardingRenterCategoryPage() {
  const router = useRouter();
  const { draft, loading, submitIntent, updateDraft } = useOnboarding();
  const [error, setError] = useState<string | null>(null);

  const handleSelectCategory = async (category: TenantType) => {
    setError(null);
    updateDraft({
      primaryIntent: PrimaryIntent.RENTER,
      renterCategory: category,
    });

    if (category === TenantType.JOB_HOLDER) {
      router.push('/onboarding/professional');
      return;
    }

    if (category === TenantType.SHORT_STAY) {
      router.push('/onboarding/short-stay');
      return;
    }

    try {
      await submitIntent({
        primaryIntent: PrimaryIntent.RENTER,
        renterCategory: category,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save renter category.');
    }

    if (category === TenantType.STUDENT) {
      router.push('/onboarding/student');
    } else if (category === TenantType.FAMILY) {
      router.push('/onboarding/family');
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <ProgressIndicator
        currentStep={2}
        totalSteps={6}
        stepTitle="Select renter category"
        backHref="/onboarding/welcome"
      />
      {error && (
        <p
          role="alert"
          className="text-sm font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg p-3"
        >
          {error}
        </p>
      )}
      <RenterCategorySelector
        selectedCategory={draft.renterCategory}
        onSelectCategory={handleSelectCategory}
        loading={loading}
      />
      <AccessibilityNotice />
    </main>
  );
}
