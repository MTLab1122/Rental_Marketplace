'use client';

import React from 'react';
import { TenantType } from '@rental-peshawar/shared-types';
import { RENTER_CATEGORY_OPTIONS } from '../../lib/onboarding/config';

interface RenterCategorySelectorProps {
  selectedCategory?: TenantType | null;
  onSelectCategory: (category: TenantType) => void | Promise<void>;
  loading?: boolean;
}

export default function RenterCategorySelector({
  selectedCategory,
  onSelectCategory,
  loading = false,
}: RenterCategorySelectorProps) {
  return (
    <section
      aria-labelledby="renter-category-heading"
      className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-sm"
    >
      <h1 id="renter-category-heading" className="text-2xl font-extrabold text-navy-900">
        Who are you searching accommodation for?
      </h1>
      <p className="text-sm text-slate-600 mt-1.5">
        RentPeshawar strictly separates student, family, working professional, and short-stay
        listings so you only see eligible properties.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
        {RENTER_CATEGORY_OPTIONS.map((option) => {
          const isSelected = selectedCategory === option.value;
          return (
            <button
              key={option.value}
              type="button"
              disabled={loading}
              data-testid={`renter-category-${option.value}`}
              aria-pressed={isSelected}
              onClick={() => onSelectCategory(option.value)}
              className={`text-left p-5 rounded-lg border-2 transition-colors min-h-[124px] flex flex-col justify-between ${
                isSelected
                  ? 'border-peshawar-700 bg-peshawar-50'
                  : 'border-slate-200 bg-white hover:border-peshawar-600 hover:bg-slate-50'
              }`}
            >
              <div>
                <h2 className="text-base font-bold text-navy-900">{option.title}</h2>
                <p className="text-xs text-slate-600 mt-1">{option.description}</p>
              </div>
              <p className="text-[11px] font-semibold text-peshawar-800 mt-3">
                {option.helperText}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
