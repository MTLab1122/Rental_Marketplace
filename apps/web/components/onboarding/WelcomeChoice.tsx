'use client';

import React from 'react';
import { PrimaryIntent } from '@rental-peshawar/shared-types';
import { ONBOARDING_HERO_COPY } from '../../lib/onboarding/config';

interface WelcomeChoiceProps {
  onSelectRenter: () => void | Promise<void>;
  onSelectLandlord: () => void | Promise<void>;
  selectedIntent?: PrimaryIntent | null;
  loading?: boolean;
}

export default function WelcomeChoice({
  onSelectRenter,
  onSelectLandlord,
  selectedIntent,
  loading = false,
}: WelcomeChoiceProps) {
  return (
    <section
      aria-labelledby="onboarding-welcome-heading"
      className="bg-white border border-slate-200 rounded-lg p-6 sm:p-10 shadow-sm max-w-4xl mx-auto"
    >
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-wider text-peshawar-700 mb-2">
          Peshawar Verified Rental Discovery
        </p>
        <h1
          id="onboarding-welcome-heading"
          className="text-2xl sm:text-4xl font-extrabold text-navy-900 tracking-tight"
        >
          {ONBOARDING_HERO_COPY.headline}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
          {ONBOARDING_HERO_COPY.supportingCopy}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
        <button
          type="button"
          disabled={loading}
          onClick={onSelectRenter}
          data-testid="welcome-choice-renter"
          aria-pressed={selectedIntent === PrimaryIntent.RENTER}
          className={`text-left p-6 rounded-lg border-2 transition-colors min-h-[140px] flex flex-col justify-between ${
            selectedIntent === PrimaryIntent.RENTER
              ? 'border-peshawar-700 bg-peshawar-50/70'
              : 'border-slate-200 bg-slate-50/50 hover:border-peshawar-600 hover:bg-peshawar-50/40'
          }`}
        >
          <div>
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-sm bg-peshawar-700 text-white mb-3">
              Renter Discovery
            </span>
            <h2 className="text-lg font-bold text-navy-900">{ONBOARDING_HERO_COPY.primaryCta}</h2>
            <p className="text-xs text-slate-600 mt-1.5">
              Choose student, family, working professional, or short-stay options tailored to your
              eligibility and budget.
            </p>
          </div>
          <span className="text-sm font-bold text-peshawar-700 mt-4 inline-flex items-center">
            Select renter path
          </span>
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={onSelectLandlord}
          data-testid="welcome-choice-landlord"
          aria-pressed={selectedIntent === PrimaryIntent.LANDLORD}
          className={`text-left p-6 rounded-lg border-2 transition-colors min-h-[140px] flex flex-col justify-between ${
            selectedIntent === PrimaryIntent.LANDLORD
              ? 'border-navy-900 bg-slate-100'
              : 'border-slate-200 bg-white hover:border-navy-700 hover:bg-slate-50'
          }`}
        >
          <div>
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-sm bg-navy-900 text-white mb-3">
              Property Owners
            </span>
            <h2 className="text-lg font-bold text-navy-900">{ONBOARDING_HERO_COPY.secondaryCta}</h2>
            <p className="text-xs text-slate-600 mt-1.5">
              List a verified home, hostel, single/shared room, portion, apartment, or residential
              unit in Peshawar.
            </p>
          </div>
          <span className="text-sm font-bold text-navy-900 mt-4 inline-flex items-center">
            Go to landlord onboarding
          </span>
        </button>
      </div>
    </section>
  );
}
