'use client';

import React from 'react';
import { GenderAccommodationPreference } from '@rental-peshawar/shared-types';
import { GENDER_ACCOMMODATION_OPTIONS } from '../../lib/onboarding/config';

interface GenderPreferenceSelectorProps {
  selected?: GenderAccommodationPreference | null;
  onSelect: (value: GenderAccommodationPreference) => void | Promise<void>;
  loading?: boolean;
}

export default function GenderPreferenceSelector({
  selected,
  onSelect,
  loading = false,
}: GenderPreferenceSelectorProps) {
  return (
    <section
      aria-labelledby="gender-accommodation-heading"
      className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-sm"
    >
      <h1 id="gender-accommodation-heading" className="text-2xl font-extrabold text-navy-900">
        Which accommodation type do you need?
      </h1>
      <p className="text-sm text-slate-600 mt-1.5">
        Used strictly to match working-professional residences with clear gender policies.
        RentPeshawar never infers gender from your name, photo, or contact details.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
        {GENDER_ACCOMMODATION_OPTIONS.map((option) => {
          const isSelected = selected === option.value;
          return (
            <button
              key={option.value}
              type="button"
              disabled={loading}
              data-testid={`gender-pref-${option.value}`}
              aria-pressed={isSelected}
              onClick={() => onSelect(option.value)}
              className={`text-left p-5 rounded-lg border-2 transition-colors min-h-[112px] flex flex-col justify-between ${
                isSelected
                  ? 'border-peshawar-700 bg-peshawar-50'
                  : 'border-slate-200 bg-white hover:border-peshawar-600 hover:bg-slate-50'
              }`}
            >
              <div>
                <h2 className="text-base font-bold text-navy-900">{option.label}</h2>
                <p className="text-xs text-slate-600 mt-1">{option.description}</p>
              </div>
              <span className="text-xs font-bold text-peshawar-700 mt-3">Select option</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
