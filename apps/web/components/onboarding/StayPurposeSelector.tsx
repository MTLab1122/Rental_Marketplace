'use client';

import React, { useState } from 'react';
import { ShortStayReason } from '@rental-peshawar/shared-types';
import { SHORT_STAY_REASON_OPTIONS } from '../../lib/onboarding/config';
import { validateStayReasonSelection } from '../../lib/onboarding/validation';

interface StayPurposeSelectorProps {
  initialReason?: ShortStayReason | null;
  initialExplanation?: string;
  onSubmit: (payload: {
    reason: ShortStayReason;
    customExplanation?: string;
  }) => void | Promise<void>;
  loading?: boolean;
}

export default function StayPurposeSelector({
  initialReason = null,
  initialExplanation = '',
  onSubmit,
  loading = false,
}: StayPurposeSelectorProps) {
  const [reason, setReason] = useState<ShortStayReason | null>(initialReason);
  const [explanation, setExplanation] = useState(initialExplanation);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const issue = validateStayReasonSelection(reason, explanation);
    if (issue) {
      setError(issue.message);
      return;
    }
    setError(null);
    if (reason) {
      await onSubmit({
        reason,
        customExplanation:
          reason === ShortStayReason.OTHER_VALID_REASON ? explanation.trim() : undefined,
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby="short-stay-reason-heading"
      className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-sm"
    >
      <h1 id="short-stay-reason-heading" className="text-2xl font-extrabold text-navy-900">
        What is the reason for your stay in Peshawar?
      </h1>
      <p className="text-sm text-slate-600 mt-1.5">
        Short-stay bookings require a valid stay purpose aligned with Peshawar rental policy. Select
        one reason to continue.
      </p>

      <fieldset className="mt-6">
        <legend className="sr-only">Valid reasons for short stay in Peshawar</legend>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SHORT_STAY_REASON_OPTIONS.map((item) => {
            const selected = reason === item.value;
            const inputId = `stay-reason-${item.value}`;
            return (
              <label
                key={item.value}
                htmlFor={inputId}
                className={`flex items-start gap-3 p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                  selected
                    ? 'border-peshawar-700 bg-peshawar-50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <input
                  id={inputId}
                  name="shortStayReason"
                  type="radio"
                  value={item.value}
                  checked={selected}
                  onChange={() => {
                    setReason(item.value);
                    setError(null);
                  }}
                  className="mt-1 h-4 w-4 text-peshawar-700 border-slate-400 focus:ring-peshawar-700"
                />
                <span>
                  <span className="block text-sm font-bold text-navy-900">{item.label}</span>
                  <span className="block text-xs text-slate-600 mt-0.5">{item.description}</span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {reason === ShortStayReason.OTHER_VALID_REASON && (
        <div className="mt-5 p-4 bg-slate-50 border border-slate-200 rounded-lg">
          <label
            htmlFor="custom-reason-explanation"
            className="block text-sm font-bold text-navy-900"
          >
            Explain your stay reason (required, 10 to 300 characters)
          </label>
          <p className="text-xs text-slate-600 mt-0.5">
            Example: Visiting Lady Reading Hospital for scheduled post-operative follow-up.
          </p>
          <textarea
            id="custom-reason-explanation"
            name="customReasonExplanation"
            rows={3}
            maxLength={300}
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="Describe your valid purpose for staying in Peshawar..."
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-navy-900 focus:border-peshawar-700"
          />
          <p className="text-[11px] text-slate-500 mt-1">
            {explanation.trim().length} / 300 characters
          </p>
        </div>
      )}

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
          {loading ? 'Saving reason...' : 'Continue to stay duration'}
        </button>
      </div>
    </form>
  );
}
