'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { PrimaryIntent } from '@rental-peshawar/shared-types';
import AccessibilityNotice from '../../../components/onboarding/AccessibilityNotice';
import ProgressIndicator from '../../../components/onboarding/ProgressIndicator';
import WelcomeChoice from '../../../components/onboarding/WelcomeChoice';
import { useOnboarding } from '../../../lib/onboarding/personalization-context';

export default function OnboardingWelcomePage() {
  const router = useRouter();
  const { draft, loading, submitIntent, updateDraft } = useOnboarding();

  const handleSelectRenter = async () => {
    updateDraft({ primaryIntent: PrimaryIntent.RENTER });
    try {
      await submitIntent({ primaryIntent: PrimaryIntent.RENTER });
    } catch {
      // Keep draft step even if backend unavailable offline
    }
    router.push('/onboarding/renter');
  };

  const handleSelectLandlord = async () => {
    updateDraft({ primaryIntent: PrimaryIntent.LANDLORD });
    try {
      await submitIntent({ primaryIntent: PrimaryIntent.LANDLORD });
    } catch {
      // Continue cleanly
    }
    router.push('/for-landlords');
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <ProgressIndicator currentStep={1} totalSteps={6} stepTitle="Choose your role" backHref="/" />
      <WelcomeChoice
        selectedIntent={draft.primaryIntent}
        onSelectRenter={handleSelectRenter}
        onSelectLandlord={handleSelectLandlord}
        loading={loading}
      />
      <AccessibilityNotice />
    </main>
  );
}
