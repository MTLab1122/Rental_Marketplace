'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PrimaryIntent, TenantType } from '@rental-peshawar/shared-types';
import AccessibilityNotice from '../../components/onboarding/AccessibilityNotice';
import WelcomeChoice from '../../components/onboarding/WelcomeChoice';
import { getCategoryLabel, getIntentLabel } from '../../lib/onboarding/config';
import { hasCompletedIntentSelection } from '../../lib/onboarding/personalization';
import { useOnboarding } from '../../lib/onboarding/personalization-context';

export default function OnboardingHubPage() {
  const router = useRouter();
  const { draft, hydrated, loading, submitIntent, updateDraft } = useOnboarding();

  const handleSelectRenter = async () => {
    updateDraft({ primaryIntent: PrimaryIntent.RENTER });
    try {
      await submitIntent({ primaryIntent: PrimaryIntent.RENTER });
    } catch {
      // Allow local step continuity if network hiccups
    }
    router.push('/onboarding/renter');
  };

  const handleSelectLandlord = async () => {
    updateDraft({ primaryIntent: PrimaryIntent.LANDLORD });
    try {
      await submitIntent({ primaryIntent: PrimaryIntent.LANDLORD });
    } catch {
      // ignore transient error before landlord navigation
    }
    router.push('/for-landlords');
  };

  const nextResumeHref = (() => {
    if (draft.primaryIntent === PrimaryIntent.LANDLORD) return '/for-landlords';
    if (!draft.renterCategory) return '/onboarding/renter';
    if (draft.renterCategory === TenantType.JOB_HOLDER && !draft.genderPreference) {
      return '/onboarding/professional';
    }
    if (draft.renterCategory === TenantType.SHORT_STAY && !draft.shortStayReason) {
      return '/onboarding/short-stay/reason';
    }
    if (draft.renterCategory === TenantType.SHORT_STAY && !draft.stayDurationPreset) {
      return '/onboarding/short-stay/duration';
    }
    return '/onboarding/preferences';
  })();

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      {hydrated && hasCompletedIntentSelection(draft) && (
        <div className="bg-peshawar-50 border border-peshawar-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-navy-900">
            <span className="font-bold">Active onboarding profile:</span>{' '}
            {getIntentLabel(draft.primaryIntent)}
            {draft.renterCategory ? ` — ${getCategoryLabel(draft.renterCategory)}` : ''}
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={nextResumeHref}
              className="bg-peshawar-700 hover:bg-peshawar-800 text-white text-xs font-bold px-4 py-2 rounded-md min-h-[38px] inline-flex items-center"
            >
              Continue setup
            </Link>
            <Link
              href="/onboarding/review"
              className="border border-slate-300 bg-white text-navy-900 hover:bg-slate-50 text-xs font-semibold px-4 py-2 rounded-md min-h-[38px] inline-flex items-center"
            >
              Review or reset
            </Link>
          </div>
        </div>
      )}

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
