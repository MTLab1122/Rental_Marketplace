'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { RecommendationItemDto } from '@rental-peshawar/shared-types';
import AccessibilityNotice from '../../../components/onboarding/AccessibilityNotice';
import ProgressIndicator from '../../../components/onboarding/ProgressIndicator';
import RecommendationCard from '../../../components/onboarding/RecommendationCard';
import { useAuth } from '../../../lib/auth-context';
import { getCategoryLabel } from '../../../lib/onboarding/config';
import { hasCompletedIntentSelection } from '../../../lib/onboarding/personalization';
import { useOnboarding } from '../../../lib/onboarding/personalization-context';
import { fetchOnboardingRecommendations } from '../../../lib/onboarding/privacy';

export default function OnboardingCompletePage() {
  const { token } = useAuth();
  const { draft, hydrated, setConsentStatus } = useOnboarding();
  const [items, setItems] = useState<RecommendationItemDto[]>([]);
  const [requiresOnboarding, setRequiresOnboarding] = useState(false);
  const [broadenFilters, setBroadenFilters] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMatches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchOnboardingRecommendations({ limit: 12, broadenFilters }, token);
      setItems(res.items || []);
      setRequiresOnboarding(Boolean(res.requiresOnboarding));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to load recommendations.');
    } finally {
      setLoading(false);
    }
  }, [broadenFilters, token]);

  useEffect(() => {
    if (!hydrated) return;
    loadMatches();
  }, [hydrated, loadMatches]);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <ProgressIndicator
        currentStep={6}
        totalSteps={6}
        stepTitle="Personalized rental recommendations"
        backHref="/onboarding/review"
      />

      <section className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-peshawar-700">
            Explainable Discovery Feed
          </p>
          <h1 className="text-2xl font-extrabold text-navy-900 mt-1">
            Matches for {getCategoryLabel(draft.renterCategory)}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Every recommendation below explains why it matches your selected category, stay purpose,
            budget, or amenities.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy-900 border border-slate-300 rounded-md px-3 py-2 cursor-pointer bg-slate-50">
            <input
              type="checkbox"
              checked={broadenFilters}
              onChange={(e) => setBroadenFilters(e.target.checked)}
              className="h-4 w-4 text-peshawar-700 rounded-sm"
            />
            Broaden optional filters
          </label>
          <Link
            href="/onboarding/preferences"
            className="border border-slate-300 text-navy-900 hover:bg-slate-50 font-semibold text-xs px-4 py-2.5 rounded-md min-h-[40px] inline-flex items-center"
          >
            Update preferences
          </Link>
          <Link
            href="/properties"
            className="bg-peshawar-700 hover:bg-peshawar-800 text-white font-bold text-xs px-4 py-2.5 rounded-md min-h-[40px] inline-flex items-center"
          >
            Open full property search
          </Link>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 text-red-800 text-sm rounded-lg p-4"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-72 bg-slate-100 border border-slate-200 rounded-lg animate-pulse"
            />
          ))}
        </div>
      ) : requiresOnboarding || !hasCompletedIntentSelection(draft) ? (
        <section className="bg-white border border-slate-200 rounded-lg p-8 text-center space-y-4">
          <h2 className="text-xl font-bold text-navy-900">
            Complete onboarding and personalization consent to see matches
          </h2>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            RentPeshawar does not show personalized recommendations until your renter category and
            consent selection are confirmed.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {draft.renterCategory && !draft.consentGranted && (
              <button
                type="button"
                onClick={async () => {
                  await setConsentStatus(true);
                  await loadMatches();
                }}
                className="bg-peshawar-700 hover:bg-peshawar-800 text-white font-bold text-sm px-5 py-2.5 rounded-lg"
              >
                Accept personalization consent and show matches
              </button>
            )}
            <Link
              href="/onboarding/welcome"
              className="border border-slate-300 text-navy-900 hover:bg-slate-50 font-bold text-sm px-5 py-2.5 rounded-lg"
            >
              Start onboarding
            </Link>
            <Link
              href={`/properties?category=${draft.renterCategory || 'STUDENT'}`}
              className="border border-slate-300 text-navy-900 font-semibold text-sm px-5 py-2.5 rounded-lg"
            >
              Browse category listings
            </Link>
          </div>
        </section>
      ) : items.length === 0 ? (
        <section className="bg-white border border-slate-200 rounded-lg p-8 text-center space-y-4">
          <h2 className="text-xl font-bold text-navy-900">
            No properties matched every strict filter
          </h2>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            Try enabling &ldquo;Broaden optional filters&rdquo; above or adjust your budget ceiling,
            localities, or amenity requirements. Category eligibility and safety filters remain
            active.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setBroadenFilters(true)}
              className="bg-peshawar-700 hover:bg-peshawar-800 text-white font-bold text-sm px-5 py-2.5 rounded-lg"
            >
              Broaden optional filters
            </button>
            <Link
              href="/onboarding/preferences"
              className="border border-slate-300 text-navy-900 font-semibold text-sm px-5 py-2.5 rounded-lg"
            >
              Adjust preferences
            </Link>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <RecommendationCard key={item.property.id} item={item} />
          ))}
        </div>
      )}

      <AccessibilityNotice />
    </main>
  );
}
