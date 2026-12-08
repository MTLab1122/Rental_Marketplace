'use client';

import React from 'react';
import Link from 'next/link';
import AccessibilityNotice from '../../../components/onboarding/AccessibilityNotice';
import ProgressIndicator from '../../../components/onboarding/ProgressIndicator';

export default function OnboardingShortStayIntroPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <ProgressIndicator
        currentStep={3}
        totalSteps={6}
        stepTitle="Short stay in Peshawar"
        backHref="/onboarding/renter"
      />

      <section className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-sm space-y-5">
        <span className="inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-sm bg-peshawar-50 text-peshawar-800 border border-peshawar-200">
          Short Stay Policy
        </span>
        <h1 className="text-2xl font-extrabold text-navy-900">
          Short-stay accommodation for verified travel reasons
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Short-stay listings support durations from 1 day up to 90 nights for valid medical
          appointments, exams, academic events, weddings, official visits, job interviews,
          conferences, or family visits.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700">
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-md">
            Step 4: Select your valid stay reason in Peshawar.
          </div>
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-md">
            Step 5: Select stay duration (1 day, 2 days, 3 days, 1 week, 2 weeks, 1 month, or custom
            dates).
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/onboarding/short-stay/reason"
            data-testid="short-stay-start-reason"
            className="bg-peshawar-700 hover:bg-peshawar-800 text-white font-bold text-sm px-6 py-3 rounded-lg min-h-[44px] inline-flex items-center"
          >
            Select stay reason
          </Link>
        </div>
      </section>

      <AccessibilityNotice />
    </main>
  );
}
