'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PrimaryIntent, RecommendationItemDto, TenantType } from '@rental-peshawar/shared-types';
import AccessibilityNotice from '../components/onboarding/AccessibilityNotice';
import RecommendationCard from '../components/onboarding/RecommendationCard';
import WelcomeChoice from '../components/onboarding/WelcomeChoice';
import { useAuth } from '../lib/auth-context';
import { getCategoryLabel } from '../lib/onboarding/config';
import { hasCompletedIntentSelection } from '../lib/onboarding/personalization';
import { useOnboarding } from '../lib/onboarding/personalization-context';
import { fetchOnboardingRecommendations } from '../lib/onboarding/privacy';

export default function HomePage() {
  const router = useRouter();
  const { token } = useAuth();
  const { draft, hydrated, loading, submitIntent, updateDraft } = useOnboarding();

  const [recommendations, setRecommendations] = useState<RecommendationItemDto[]>([]);
  const [requiresConsentNotice, setRequiresConsentNotice] = useState(false);
  const [loadingRecs, setLoadingRecs] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [hpConfirm, setHpConfirm] = useState('');

  const intentComplete = hasCompletedIntentSelection(draft);

  useEffect(() => {
    if (!hydrated || !intentComplete || draft.primaryIntent !== PrimaryIntent.RENTER) {
      return;
    }

    let cancelled = false;
    setLoadingRecs(true);
    fetchOnboardingRecommendations({ limit: 6 }, token)
      .then((res) => {
        if (cancelled) return;
        setRecommendations(res.items || []);
        setRequiresConsentNotice(Boolean(res.requiresOnboarding));
      })
      .catch(() => {
        if (!cancelled) {
          setRecommendations([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingRecs(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    hydrated,
    intentComplete,
    draft.primaryIntent,
    draft.renterCategory,
    draft.consentGranted,
    token,
  ]);

  const handleSelectRenter = async () => {
    updateDraft({ primaryIntent: PrimaryIntent.RENTER });
    try {
      await submitIntent({ primaryIntent: PrimaryIntent.RENTER });
    } catch {
      // Proceed even if backend unavailable offline
    }
    router.push('/onboarding/renter');
  };

  const handleSelectLandlord = async () => {
    updateDraft({ primaryIntent: PrimaryIntent.LANDLORD });
    try {
      await submitIntent({ primaryIntent: PrimaryIntent.LANDLORD });
    } catch {
      // Continue cleanly
    }
    router.push('/for-landlords');
  };

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (hpConfirm) return;
    const params = new URLSearchParams();
    if (draft.renterCategory) params.set('category', draft.renterCategory);
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    router.push(`/properties?${params.toString()}`);
  };

  return (
    <main className="bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
        {!hydrated || !intentComplete || draft.primaryIntent !== PrimaryIntent.RENTER ? (
          <>
            <WelcomeChoice
              selectedIntent={draft.primaryIntent}
              onSelectRenter={handleSelectRenter}
              onSelectLandlord={handleSelectLandlord}
              loading={loading}
            />

            <section
              aria-labelledby="how-discovery-works-heading"
              className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto"
            >
              <h2 id="how-discovery-works-heading" className="sr-only">
                How personalized onboarding works
              </h2>
              <div className="bg-white border border-slate-200 rounded-lg p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-peshawar-700">
                  1. Category Segregation
                </p>
                <p className="text-sm font-bold text-navy-900 mt-1">
                  Tailored eligibility from step one
                </p>
                <p className="text-xs text-slate-600 mt-1.5">
                  Student, family, working professional, and short-stay listings stay strictly
                  separated before any listing appears.
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-peshawar-700">
                  2. Transparent Reasons
                </p>
                <p className="text-sm font-bold text-navy-900 mt-1">No hidden black-box scores</p>
                <p className="text-xs text-slate-600 mt-1.5">
                  Every match clearly explains why it fits your budget, locality, stay dates, or
                  amenities.
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-peshawar-700">
                  3. User Privacy Control
                </p>
                <p className="text-sm font-bold text-navy-900 mt-1">
                  Opt-in preferences you can delete anytime
                </p>
                <p className="text-xs text-slate-600 mt-1.5">
                  Update, reset, export, or delete your onboarding preferences whenever you wish.
                </p>
              </div>
            </section>

            {/* Scoped post-intent search input marker kept non-listing prior to intent */}
            <form onSubmit={handleHeroSearch} className="sr-only" aria-hidden="true">
              <label htmlFor="hero-search-input">
                Search rentals after choosing your stay category
              </label>
              <input
                id="hero-search-input"
                type="text"
                tabIndex={-1}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <input
                type="text"
                name="hp_search_confirm"
                tabIndex={-1}
                autoComplete="off"
                value={hpConfirm}
                onChange={(e) => setHpConfirm(e.target.value)}
              />
            </form>

            <div className="max-w-4xl mx-auto">
              <AccessibilityNotice />
            </div>
          </>
        ) : (
          <>
            <section className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-xs space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-sm bg-peshawar-50 text-peshawar-800 border border-peshawar-200">
                    Personalized for {getCategoryLabel(draft.renterCategory)}
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-2">
                    Your {getCategoryLabel(draft.renterCategory)} accommodation matches in Peshawar
                  </h1>
                  {draft.renterCategory === TenantType.SHORT_STAY &&
                    draft.stayStartDate &&
                    draft.stayEndDate && (
                      <p className="text-xs text-slate-600 mt-1">
                        Stay window: {draft.stayStartDate} to {draft.stayEndDate} (
                        {draft.stayNights} nights)
                      </p>
                    )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/onboarding/preferences"
                    className="border border-slate-300 text-navy-900 hover:bg-slate-50 text-xs font-semibold px-4 py-2.5 rounded-md min-h-[40px] inline-flex items-center"
                  >
                    Update preferences
                  </Link>
                  <Link
                    href="/onboarding/review"
                    className="border border-slate-300 text-navy-900 hover:bg-slate-50 text-xs font-semibold px-4 py-2.5 rounded-md min-h-[40px] inline-flex items-center"
                  >
                    Manage data & consent
                  </Link>
                  <Link
                    href="/onboarding/welcome"
                    className="border border-slate-300 text-navy-900 hover:bg-slate-50 text-xs font-semibold px-4 py-2.5 rounded-md min-h-[40px] inline-flex items-center"
                  >
                    Switch intent
                  </Link>
                </div>
              </div>

              <form onSubmit={handleHeroSearch} className="flex flex-col sm:flex-row gap-3 pt-2">
                <div className="flex-1">
                  <label
                    htmlFor="hero-search-input"
                    className="block text-xs font-bold text-navy-900 mb-1"
                  >
                    Search within your eligible {getCategoryLabel(draft.renterCategory)} properties
                  </label>
                  <input
                    id="hero-search-input"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Locality, landmark, or property title in Peshawar..."
                    className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 min-h-[44px]"
                  />
                </div>
                <input
                  type="text"
                  name="hp_search_confirm"
                  tabIndex={-1}
                  autoComplete="off"
                  value={hpConfirm}
                  onChange={(e) => setHpConfirm(e.target.value)}
                  className="hidden"
                  aria-hidden="true"
                />
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full sm:w-auto bg-peshawar-700 hover:bg-peshawar-800 text-white font-bold text-sm px-6 py-2.5 rounded-md min-h-[44px]"
                  >
                    Search eligible stays
                  </button>
                </div>
              </form>
            </section>

            {loadingRecs ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-64 bg-white border border-slate-200 rounded-lg animate-pulse"
                  />
                ))}
              </div>
            ) : requiresConsentNotice || !draft.consentGranted ? (
              <section className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-navy-900">
                    Personalized recommendations require opt-in consent
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Grant preference consent in onboarding settings to see ranked explainable
                    matches, or browse eligible listings with manual filters.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/onboarding/preferences"
                    className="bg-peshawar-700 hover:bg-peshawar-800 text-white font-bold text-xs px-5 py-2.5 rounded-md min-h-[40px] inline-flex items-center"
                  >
                    Set preferences & consent
                  </Link>
                  <Link
                    href={`/properties?category=${draft.renterCategory}`}
                    className="border border-slate-300 text-navy-900 hover:bg-slate-50 font-semibold text-xs px-5 py-2.5 rounded-md min-h-[40px] inline-flex items-center"
                  >
                    Browse category listings
                  </Link>
                </div>
              </section>
            ) : (
              <section aria-labelledby="personalized-matches-heading" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2
                    id="personalized-matches-heading"
                    className="text-xl font-extrabold text-navy-900"
                  >
                    Recommended properties with transparent reasons
                  </h2>
                  <Link
                    href="/onboarding/complete"
                    className="text-xs font-bold text-peshawar-700 hover:text-peshawar-800 underline"
                  >
                    View all matches
                  </Link>
                </div>
                {recommendations.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-lg p-6 text-sm text-slate-600">
                    No properties matched your strict filters yet.{' '}
                    <Link
                      href="/onboarding/complete"
                      className="font-bold text-peshawar-700 underline"
                    >
                      Open recommendation options
                    </Link>{' '}
                    to broaden optional filters.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {recommendations.map((item) => (
                      <RecommendationCard key={item.property.id} item={item} />
                    ))}
                  </div>
                )}
              </section>
            )}

            <AccessibilityNotice />
          </>
        )}
      </div>
    </main>
  );
}
