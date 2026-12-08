'use client';

import React from 'react';
import { ONBOARDING_CONSENT_COPY } from '../../lib/onboarding/config';

interface ConsentNoticeProps {
  granted: boolean;
  onChange: (granted: boolean) => void;
  error?: string;
}

export default function ConsentNotice({ granted, onChange, error }: ConsentNoticeProps) {
  return (
    <div className="bg-peshawar-50/70 border border-peshawar-200 rounded-lg p-4">
      <div className="flex items-start gap-3">
        <input
          id="onboarding-consent-checkbox"
          type="checkbox"
          checked={granted}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-1 h-5 w-5 rounded-sm border-peshawar-400 text-peshawar-700 focus:ring-peshawar-700"
        />
        <div>
          <label
            htmlFor="onboarding-consent-checkbox"
            className="block text-sm font-semibold text-navy-900 cursor-pointer"
          >
            Consent to personalize rental discovery
          </label>
          <p className="text-xs text-slate-700 mt-1">{ONBOARDING_CONSENT_COPY}</p>
        </div>
      </div>
      {error && (
        <p role="alert" className="text-xs font-semibold text-red-700 mt-2">
          {error}
        </p>
      )}
    </div>
  );
}
