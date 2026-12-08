'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PreferenceHistoryItemDto, TenantType } from '@rental-peshawar/shared-types';
import {
  getCategoryLabel,
  getIntentLabel,
  PESHAWAR_ONBOARDING_LOCALITIES,
  PROPERTY_TYPE_LABELS,
  SHORT_STAY_REASON_OPTIONS,
} from '../../lib/onboarding/config';
import { OnboardingDraftState } from '../../lib/onboarding/personalization';

interface PreferenceReviewProps {
  draft: OnboardingDraftState;
  history: PreferenceHistoryItemDto[];
  onResetAll: () => Promise<void>;
  onWithdrawConsent: () => Promise<void>;
  onExportJson: () => Promise<Record<string, unknown>>;
  onContinueToMatches: () => void;
  loading?: boolean;
}

export default function PreferenceReview({
  draft,
  history,
  onResetAll,
  onWithdrawConsent,
  onExportJson,
  onContinueToMatches,
  loading = false,
}: PreferenceReviewProps) {
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [exportPreview, setExportPreview] = useState<string | null>(null);

  const localityNames = draft.preferredLocalities.map(
    (id) => PESHAWAR_ONBOARDING_LOCALITIES.find((l) => l.id === id)?.name || id,
  );

  const shortStayReasonLabel = SHORT_STAY_REASON_OPTIONS.find(
    (r) => r.value === draft.shortStayReason,
  )?.label;

  const handleExport = async () => {
    const exported = await onExportJson();
    const formatted = JSON.stringify(exported, null, 2);
    setExportPreview(formatted);
    setStatusMsg('Prepared your preference export below.');

    if (typeof window !== 'undefined') {
      const blob = new Blob([formatted], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'rentpeshawar-preferences-export.json';
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <section
      aria-labelledby="preference-review-heading"
      className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-sm space-y-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 id="preference-review-heading" className="text-2xl font-extrabold text-navy-900">
            Review and manage your onboarding preferences
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Confirm your selected stay profile and privacy controls before viewing personalized
            matches.
          </p>
        </div>
        <button
          type="button"
          onClick={onContinueToMatches}
          data-testid="review-view-matches-btn"
          className="bg-peshawar-700 hover:bg-peshawar-800 text-white font-bold text-sm px-5 py-2.5 rounded-lg min-h-[44px]"
        >
          View matched properties
        </button>
      </div>

      <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
          <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Primary intent
          </dt>
          <dd className="font-bold text-navy-900 mt-1">{getIntentLabel(draft.primaryIntent)}</dd>
        </div>

        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
          <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Renter category
          </dt>
          <dd className="font-bold text-navy-900 mt-1">{getCategoryLabel(draft.renterCategory)}</dd>
        </div>

        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
          <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Personalization consent
          </dt>
          <dd className="font-bold text-navy-900 mt-1">
            {draft.consentGranted ? 'Granted (explicit opt-in)' : 'Not granted'}
          </dd>
        </div>

        {draft.renterCategory === TenantType.JOB_HOLDER && draft.genderPreference && (
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Accommodation policy
            </dt>
            <dd className="font-bold text-navy-900 mt-1">
              {draft.genderPreference.replace(/_/g, ' ')}
            </dd>
          </div>
        )}

        {draft.renterCategory === TenantType.SHORT_STAY && (
          <>
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Stay reason
              </dt>
              <dd className="font-bold text-navy-900 mt-1">
                {shortStayReasonLabel || draft.shortStayReason || 'Not specified'}
              </dd>
              {draft.customReasonExplanation && (
                <p className="text-xs text-slate-600 mt-1">{draft.customReasonExplanation}</p>
              )}
            </div>
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Stay duration and dates
              </dt>
              <dd className="font-bold text-navy-900 mt-1">
                {draft.stayNights ? `${draft.stayNights} nights` : 'Not selected'}
              </dd>
              {draft.stayStartDate && draft.stayEndDate && (
                <p className="text-xs text-slate-600 mt-1">
                  {draft.stayStartDate} to {draft.stayEndDate}
                </p>
              )}
            </div>
          </>
        )}

        {localityNames.length > 0 && (
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Preferred localities
            </dt>
            <dd className="font-bold text-navy-900 mt-1">{localityNames.join(', ')}</dd>
          </div>
        )}

        {(draft.maxMonthlyRentPkr || draft.maxNightlyBudgetPkr) && (
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Budget ceiling
            </dt>
            <dd className="font-bold text-navy-900 mt-1">
              {draft.maxNightlyBudgetPkr
                ? `PKR ${draft.maxNightlyBudgetPkr.toLocaleString()} / night`
                : `PKR ${draft.maxMonthlyRentPkr?.toLocaleString()} / month`}
            </dd>
          </div>
        )}

        {draft.preferredPropertyType && (
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Property type
            </dt>
            <dd className="font-bold text-navy-900 mt-1">
              {PROPERTY_TYPE_LABELS[
                draft.preferredPropertyType as keyof typeof PROPERTY_TYPE_LABELS
              ] || draft.preferredPropertyType}
            </dd>
          </div>
        )}
      </dl>

      <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-200">
        <Link
          href="/onboarding/preferences"
          className="border border-slate-300 text-navy-900 hover:bg-slate-50 font-semibold text-xs px-4 py-2.5 rounded-lg min-h-[40px] inline-flex items-center"
        >
          Update preferences
        </Link>
        <Link
          href="/onboarding/welcome"
          className="border border-slate-300 text-navy-900 hover:bg-slate-50 font-semibold text-xs px-4 py-2.5 rounded-lg min-h-[40px] inline-flex items-center"
        >
          Change category
        </Link>
        <button
          type="button"
          disabled={loading}
          onClick={handleExport}
          className="border border-slate-300 text-navy-900 hover:bg-slate-50 font-semibold text-xs px-4 py-2.5 rounded-lg min-h-[40px]"
        >
          Export preference data (JSON)
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={async () => {
            await onResetAll();
            setStatusMsg('Saved preference data deleted.');
          }}
          className="border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 font-semibold text-xs px-4 py-2.5 rounded-lg min-h-[40px]"
        >
          Delete preferences
        </button>
        {draft.consentGranted && (
          <button
            type="button"
            disabled={loading}
            onClick={async () => {
              await onWithdrawConsent();
              setStatusMsg('Consent withdrawn and personalization preferences cleared.');
            }}
            className="border border-red-300 bg-red-50 text-red-800 hover:bg-red-100 font-semibold text-xs px-4 py-2.5 rounded-lg min-h-[40px]"
          >
            Withdraw consent and clear data
          </button>
        )}
      </div>

      {statusMsg && (
        <p
          role="status"
          className="text-xs font-semibold text-peshawar-800 bg-peshawar-50 border border-peshawar-200 rounded-md px-3 py-2"
        >
          {statusMsg}
        </p>
      )}

      {exportPreview && (
        <div className="bg-slate-900 text-slate-100 rounded-lg p-4 overflow-x-auto text-xs">
          <pre>{exportPreview}</pre>
        </div>
      )}

      {history.length > 0 && (
        <div className="pt-4 border-t border-slate-200">
          <h2 className="text-sm font-bold text-navy-900 mb-2">Preference history</h2>
          <ul className="space-y-1.5 text-xs text-slate-600">
            {history.slice(0, 8).map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-md border border-slate-200"
              >
                <span className="font-semibold text-navy-900">
                  {item.changeType.replace(/_/g, ' ')}
                </span>
                <span>{new Date(item.createdAt).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
