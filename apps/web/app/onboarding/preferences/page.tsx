'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { OnboardingPreferencesRequestDto, TenantType } from '@rental-peshawar/shared-types';
import AccessibilityNotice from '../../../components/onboarding/AccessibilityNotice';
import PreferenceForm from '../../../components/onboarding/PreferenceForm';
import ProgressIndicator from '../../../components/onboarding/ProgressIndicator';
import { hasCompletedIntentSelection } from '../../../lib/onboarding/personalization';
import { useOnboarding } from '../../../lib/onboarding/personalization-context';

export default function OnboardingPreferencesPage() {
  const router = useRouter();
  const { draft, hydrated, loading, submitPreferences, updateDraft } = useOnboarding();

  const backHref = (() => {
    if (draft.renterCategory === TenantType.JOB_HOLDER) return '/onboarding/professional';
    if (draft.renterCategory === TenantType.SHORT_STAY) return '/onboarding/short-stay/duration';
    if (draft.renterCategory === TenantType.STUDENT) return '/onboarding/student';
    if (draft.renterCategory === TenantType.FAMILY) return '/onboarding/family';
    return '/onboarding/renter';
  })();

  if (hydrated && !hasCompletedIntentSelection(draft)) {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
        <ProgressIndicator
          currentStep={6}
          totalSteps={6}
          stepTitle="Personalized preferences"
          backHref="/onboarding/welcome"
        />
        <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <h1 className="text-xl font-extrabold text-navy-900">
            Complete your stay category selection first
          </h1>
          <p className="text-sm text-slate-600">
            Select your renter category (and accommodation policy or short-stay reason/dates if
            applicable) before customizing preferences.
          </p>
          <Link
            href="/onboarding/welcome"
            className="inline-flex items-center bg-peshawar-700 hover:bg-peshawar-800 text-white font-bold text-sm px-5 py-2.5 rounded-lg min-h-[42px]"
          >
            Start onboarding
          </Link>
        </section>
      </main>
    );
  }

  const handleSave = async (payload: OnboardingPreferencesRequestDto) => {
    await submitPreferences(payload);
    router.push('/onboarding/review');
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <ProgressIndicator
        currentStep={6}
        totalSteps={6}
        stepTitle="Personalized preferences"
        backHref={backHref}
      />
      <PreferenceForm
        draft={draft}
        onDraftChange={updateDraft}
        onSavePreferences={handleSave}
        onSkipOptional={() => router.push('/onboarding/review')}
        loading={loading}
      />
      <AccessibilityNotice />
    </main>
  );
}
