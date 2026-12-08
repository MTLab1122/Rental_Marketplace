'use client';

import React from 'react';
import Link from 'next/link';

interface ProgressIndicatorProps {
  currentStep: number;
  totalSteps: number;
  stepTitle: string;
  backHref?: string;
  onBack?: () => void;
}

export default function ProgressIndicator({
  currentStep,
  totalSteps,
  stepTitle,
  onBack,
  backHref,
}: ProgressIndicatorProps) {
  const safeTotal = Math.max(1, totalSteps);
  const clampedStep = Math.min(Math.max(1, currentStep), safeTotal);
  const percent = Math.round((clampedStep / safeTotal) * 100);

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 mb-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-3">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="text-xs font-semibold text-navy-700 hover:text-peshawar-700 border border-slate-300 rounded-md px-3 py-1.5 min-h-[36px]"
            >
              Back
            </button>
          ) : backHref ? (
            <Link
              href={backHref}
              className="text-xs font-semibold text-navy-700 hover:text-peshawar-700 border border-slate-300 rounded-md px-3 py-1.5 min-h-[36px] inline-flex items-center"
            >
              Back
            </Link>
          ) : null}
          <span className="text-xs font-bold uppercase tracking-wider text-peshawar-800 bg-peshawar-50 border border-peshawar-200 rounded-md px-2.5 py-1">
            Step {clampedStep} of {safeTotal}
          </span>
        </div>
        <span className="text-sm font-semibold text-navy-900">{stepTitle}</span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={clampedStep}
        aria-valuemin={1}
        aria-valuemax={safeTotal}
        aria-label={`Onboarding progress: Step ${clampedStep} of ${safeTotal}, ${stepTitle}`}
        className="w-full h-2 bg-slate-100 rounded-sm overflow-hidden"
      >
        <div
          className="h-full bg-peshawar-700 transition-all duration-200"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
