'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PrimaryIntent, StayDurationPreset, TenantType } from '@rental-peshawar/shared-types';
import AccessibilityNotice from '../../../../components/onboarding/AccessibilityNotice';
import ProgressIndicator from '../../../../components/onboarding/ProgressIndicator';
import StayDurationSelector from '../../../../components/onboarding/StayDurationSelector';
import { useOnboarding } from '../../../../lib/onboarding/personalization-context';

export default function OnboardingShortStayDurationPage() {
  const router = useRouter();
  const { draft, hydrated, loading, submitIntent, updateDraft } = useOnboarding();
  const [error, setError] = useState<string | null>(null);

  const handleDurationSubmit = async ({
    preset,
    startDate,
    endDate,
    nights,
  }: {
    preset: StayDurationPreset;
    startDate: string;
    endDate: string;
    nights: number;
  }) => {
    if (!draft.shortStayReason) {
      setError('Select your stay reason before choosing duration.');
      return;
    }

    setError(null);
    updateDraft({
      primaryIntent: PrimaryIntent.RENTER,
      renterCategory: TenantType.SHORT_STAY,
      stayDurationPreset: preset,
      stayStartDate: startDate,
      stayEndDate: endDate,
      stayNights: nights,
    });

    try {
      await submitIntent({
        primaryIntent: PrimaryIntent.RENTER,
        renterCategory: TenantType.SHORT_STAY,
        shortStayReason: draft.shortStayReason,
        customReasonExplanation: draft.customReasonExplanation || undefined,
        stayDurationPreset: preset,
        stayStartDate: startDate,
        stayEndDate: endDate,
        stayNights: nights,
      });
      router.push('/onboarding/preferences');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save stay duration.');
    }
  };

  if (hydrated && !draft.shortStayReason) {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
        <ProgressIndicator
          currentStep={5}
          totalSteps={6}
          stepTitle="Short-stay duration"
          backHref="/onboarding/short-stay/reason"
        />
        <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <h1 className="text-xl font-extrabold text-navy-900">Select a stay reason first</h1>
          <p className="text-sm text-slate-600">
            Short-stay stays in Peshawar require a valid stay reason before selecting stay dates.
          </p>
          <Link
            href="/onboarding/short-stay/reason"
            className="inline-flex items-center bg-peshawar-700 hover:bg-peshawar-800 text-white font-bold text-sm px-5 py-2.5 rounded-lg min-h-[42px]"
          >
            Choose stay reason
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <ProgressIndicator
        currentStep={5}
        totalSteps={6}
        stepTitle="Short-stay duration"
        backHref="/onboarding/short-stay/reason"
      />
      {error && (
        <p
          role="alert"
          className="text-sm font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg p-3"
        >
          {error}
        </p>
      )}
      <StayDurationSelector
        initialPreset={draft.stayDurationPreset}
        initialStartDate={draft.stayStartDate}
        initialEndDate={draft.stayEndDate}
        initialNights={draft.stayNights}
        onSubmit={handleDurationSubmit}
        loading={loading}
      />
      <AccessibilityNotice />
    </main>
  );
}
