'use client';

import React from 'react';
import Link from 'next/link';
import AccessibilityNotice from '../../../components/onboarding/AccessibilityNotice';
import ProgressIndicator from '../../../components/onboarding/ProgressIndicator';

export default function OnboardingStudentPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <ProgressIndicator
        currentStep={3}
        totalSteps={6}
        stepTitle="Student accommodation profile"
        backHref="/onboarding/renter"
      />

      <section className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-sm space-y-5">
        <span className="inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-sm bg-peshawar-50 text-peshawar-800 border border-peshawar-200">
          Student Discovery Mode
        </span>
        <h1 className="text-2xl font-extrabold text-navy-900">
          Verified student housing across Peshawar
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Your search is scoped strictly to student-eligible properties near University Town, Board
          Bazar, Hayatabad, and Saddar. Family-only listings and residential units reserved for
          other categories are excluded automatically.
        </p>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700">
          <li className="p-3.5 bg-slate-50 border border-slate-200 rounded-md">
            Eligible room formats: single room, shared room, hostel bed, student portion, or
            apartment.
          </li>
          <li className="p-3.5 bg-slate-50 border border-slate-200 rounded-md">
            Optional preferences: campus proximity, study-friendly quiet hours, Wi-Fi, mess/food,
            and laundry.
          </li>
        </ul>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/onboarding/preferences"
            data-testid="student-continue-preferences"
            className="bg-peshawar-700 hover:bg-peshawar-800 text-white font-bold text-sm px-6 py-3 rounded-lg min-h-[44px] inline-flex items-center"
          >
            Continue to student preferences
          </Link>
          <Link
            href="/onboarding/review"
            className="border border-slate-300 text-navy-900 hover:bg-slate-50 font-semibold text-sm px-5 py-3 rounded-lg min-h-[44px] inline-flex items-center"
          >
            Skip optional preferences
          </Link>
        </div>
      </section>

      <AccessibilityNotice />
    </main>
  );
}
