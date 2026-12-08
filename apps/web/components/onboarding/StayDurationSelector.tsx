'use client';

import React, { useEffect, useState } from 'react';
import { StayDurationPreset } from '@rental-peshawar/shared-types';
import { STAY_DURATION_OPTIONS } from '../../lib/onboarding/config';
import {
  calculateNightsBetween,
  getTodayDateIso,
  validateStayDurationInput,
} from '../../lib/onboarding/validation';

interface StayDurationSelectorProps {
  initialPreset?: StayDurationPreset | null;
  initialStartDate?: string;
  initialEndDate?: string;
  initialNights?: number | null;
  onSubmit: (payload: {
    preset: StayDurationPreset;
    startDate: string;
    endDate: string;
    nights: number;
  }) => void | Promise<void>;
  loading?: boolean;
}

export default function StayDurationSelector({
  initialPreset = null,
  initialStartDate = '',
  initialEndDate = '',
  initialNights = null,
  onSubmit,
  loading = false,
}: StayDurationSelectorProps) {
  const today = getTodayDateIso();
  const [preset, setPreset] = useState<StayDurationPreset | null>(initialPreset);
  const [startDate, setStartDate] = useState(initialStartDate || today);
  const [endDate, setEndDate] = useState(initialEndDate || '');
  const [nightsInput, setNightsInput] = useState<string>(
    initialNights ? String(initialNights) : '',
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (preset === StayDurationPreset.CUSTOM && startDate && endDate) {
      const computed = calculateNightsBetween(startDate, endDate);
      if (computed !== null && computed > 0) {
        setNightsInput(String(computed));
      }
    }
  }, [preset, startDate, endDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericNights =
      preset === StayDurationPreset.CUSTOM && nightsInput !== '' ? Number(nightsInput) : undefined;

    const result = validateStayDurationInput({
      preset,
      startDate,
      endDate: preset === StayDurationPreset.CUSTOM ? endDate : undefined,
      nights: numericNights,
    });

    if (result.error) {
      setError(result.error.message);
      return;
    }

    if (result.resolved && preset) {
      setError(null);
      await onSubmit({
        preset,
        startDate: result.resolved.startDate,
        endDate: result.resolved.endDate,
        nights: result.resolved.nights,
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby="stay-duration-heading"
      className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-sm"
    >
      <h1 id="stay-duration-heading" className="text-2xl font-extrabold text-navy-900">
        How long do you need to stay?
      </h1>
      <p className="text-sm text-slate-600 mt-1.5">
        Choose a standard duration or specify exact check-in and check-out dates (up to 90 nights).
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-6">
        {STAY_DURATION_OPTIONS.map((option) => {
          const selected = preset === option.value;
          return (
            <button
              key={option.value}
              type="button"
              data-testid={`duration-${option.value}`}
              aria-pressed={selected}
              onClick={() => {
                setPreset(option.value);
                setError(null);
              }}
              className={`text-left p-4 rounded-lg border-2 transition-colors min-h-[84px] ${
                selected
                  ? 'border-peshawar-700 bg-peshawar-50'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <span className="block text-sm font-bold text-navy-900">{option.label}</span>
              <span className="block text-xs text-slate-600 mt-1">{option.helper}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 border border-slate-200 rounded-lg p-4">
        <div>
          <label htmlFor="stay-start-date" className="block text-xs font-bold text-navy-900 mb-1">
            Check-in date
          </label>
          <input
            id="stay-start-date"
            type="date"
            min={today}
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setError(null);
            }}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-navy-900 bg-white min-h-[42px]"
          />
        </div>

        {preset === StayDurationPreset.CUSTOM ? (
          <>
            <div>
              <label htmlFor="stay-end-date" className="block text-xs font-bold text-navy-900 mb-1">
                Check-out date
              </label>
              <input
                id="stay-end-date"
                type="date"
                min={startDate || today}
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setError(null);
                }}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-navy-900 bg-white min-h-[42px]"
              />
            </div>

            <div>
              <label htmlFor="stay-nights" className="block text-xs font-bold text-navy-900 mb-1">
                Number of nights (1–90)
              </label>
              <input
                id="stay-nights"
                type="number"
                min={1}
                max={90}
                value={nightsInput}
                onChange={(e) => {
                  setNightsInput(e.target.value);
                  setError(null);
                }}
                placeholder="Calculated automatically"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-navy-900 bg-white min-h-[42px]"
              />
            </div>
          </>
        ) : (
          <div className="sm:col-span-2 flex items-center text-xs text-slate-600">
            Select check-in date; check-out date and total nights will be calculated automatically
            based on your chosen stay option.
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm font-semibold text-red-700 mt-4">
          {error}
        </p>
      )}

      <div className="mt-6 flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="bg-peshawar-700 hover:bg-peshawar-800 text-white font-bold text-sm px-6 py-3 rounded-lg min-h-[44px] disabled:opacity-60"
        >
          {loading ? 'Saving dates...' : 'Continue to personalized preferences'}
        </button>
      </div>
    </form>
  );
}
