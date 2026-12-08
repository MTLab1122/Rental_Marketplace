'use client';

import React, { useEffect, useState } from 'react';
import {
  createAmenityAdmin,
  getAdminOnboardingAnalytics,
  getAdminOnboardingTaxonomy,
  updateAmenityAdmin,
  updatePropertyTypeAdmin,
  updateStayDurationConfig,
  updateStayReasonConfig,
} from '../../lib/api';

function DistributionCard({
  title,
  data,
}: {
  title: string;
  data: Record<string, number> | undefined;
}) {
  const entries = Object.entries(data || {});
  const total = entries.reduce((acc, [, v]) => acc + v, 0);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
      <h2 className="text-sm font-bold text-slate-100">{title}</h2>
      {entries.length === 0 ? (
        <p className="text-xs text-slate-500">No recorded entries yet.</p>
      ) : (
        <div className="space-y-2.5">
          {entries.map(([key, count]) => {
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            return (
              <div key={key} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-medium">{key.replace(/_/g, ' ')}</span>
                  <span className="text-slate-400 font-mono">
                    {count} ({pct}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-950 rounded-sm overflow-hidden border border-slate-800">
                  <div className="h-full bg-teal-500 rounded-sm" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AdminOnboardingAnalyticsPage() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [taxonomy, setTaxonomy] = useState<{
    stayReasons: any[];
    stayDurations: any[];
    amenities: any[];
    propertyTypes: any[];
  }>({ stayReasons: [], stayDurations: [], amenities: [], propertyTypes: [] });
  const [newAmenity, setNewAmenity] = useState({ name: '', code: '', category: 'Utilities' });
  const [savingTaxonomy, setSavingTaxonomy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [stats, tax] = await Promise.all([
        getAdminOnboardingAnalytics().catch(() => null),
        getAdminOnboardingTaxonomy().catch(() => ({
          stayReasons: [],
          stayDurations: [],
          amenities: [],
          propertyTypes: [],
        })),
      ]);
      setAnalytics(stats);
      setTaxonomy({
        stayReasons: Array.isArray(tax?.stayReasons) ? tax.stayReasons : [],
        stayDurations: Array.isArray(tax?.stayDurations) ? tax.stayDurations : [],
        amenities: Array.isArray(tax?.amenities) ? tax.amenities : [],
        propertyTypes: Array.isArray(tax?.propertyTypes) ? tax.propertyTypes : [],
      });
    } catch (err: any) {
      setError(err?.message || 'Unable to load onboarding analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleReason = async (code: string, currentActive: boolean) => {
    try {
      await updateStayReasonConfig(code, { isActive: !currentActive });
      await loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to update stay reason status.');
    }
  };

  const handleToggleDuration = async (code: string, currentActive: boolean) => {
    try {
      await updateStayDurationConfig(code, { isActive: !currentActive });
      await loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to update stay duration status.');
    }
  };

  const handleTogglePropertyType = async (code: string, currentActive: boolean) => {
    try {
      await updatePropertyTypeAdmin(code, { isActive: !currentActive });
      await loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to update property type visibility.');
    }
  };

  const handleCreateAmenity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAmenity.name.trim() || !newAmenity.code.trim()) return;
    try {
      setSavingTaxonomy(true);
      await createAmenityAdmin(newAmenity);
      setNewAmenity({ name: '', code: '', category: 'Utilities' });
      await loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to add amenity.');
    } finally {
      setSavingTaxonomy(false);
    }
  };

  const handleRenameAmenity = async (id: string, nextName: string) => {
    if (!nextName.trim()) return;
    try {
      await updateAmenityAdmin(id, { name: nextName.trim() });
      await loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to rename amenity.');
    }
  };

  if (loading) {
    return (
      <div className="p-8 space-y-6 animate-pulse">
        <div className="h-8 bg-slate-800 rounded w-1/3" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-24 bg-slate-900 rounded-xl border border-slate-800" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">
            Personalized Onboarding & Stay-Purpose Analytics
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Aggregated anonymized counts of onboarding intents, stay reasons, stay durations,
            budgets, and demand signals across Peshawar.
          </p>
        </div>
        <button
          type="button"
          onClick={loadData}
          className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700"
        >
          Refresh Metrics
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs rounded-lg"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-400">Active Onboarding Profiles</p>
          <p className="text-2xl font-extrabold text-white mt-1">
            {(analytics?.totalSessions ?? 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-400">Accessibility Requirements</p>
          <p className="text-2xl font-extrabold text-teal-400 mt-1">
            {(analytics?.accessibilityDemandCount ?? 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-400">Recommendation Views</p>
          <p className="text-2xl font-extrabold text-sky-400 mt-1">
            {(analytics?.recommendationViewsCount ?? 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-400">Recommendation Clicks</p>
          <p className="text-2xl font-extrabold text-emerald-400 mt-1">
            {(analytics?.recommendationClicksCount ?? 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-400">Search Queries Logged</p>
          <p className="text-2xl font-extrabold text-amber-400 mt-1">
            {(analytics?.searchQueriesCount ?? 0).toLocaleString()}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <DistributionCard title="Primary Intent Breakdown" data={analytics?.intentCounts} />
        <DistributionCard
          title="Renter Category Distribution"
          data={analytics?.categoryDistribution}
        />
        <DistributionCard
          title="Short-Stay Reason Distribution"
          data={analytics?.shortStayReasonDistribution}
        />
        <DistributionCard
          title="Stay Duration Distribution"
          data={analytics?.stayDurationDistribution}
        />
        <DistributionCard
          title="Job Holder Accommodation Policy"
          data={analytics?.genderPreferenceDistribution}
        />
        <DistributionCard title="Budget Tier Distribution" data={analytics?.budgetDistribution} />
        <DistributionCard title="Property Type Demand" data={analytics?.propertyTypeDemand} />
        <DistributionCard title="Top Amenity Requirements" data={analytics?.amenityDemand} />
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-100">Locality Demand</h2>
          {(analytics?.localityDemand || []).length === 0 ? (
            <p className="text-xs text-slate-500">No locality preferences saved yet.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {analytics.localityDemand.map((loc: any) => (
                <li key={loc.localityId} className="flex justify-between text-slate-300">
                  <span>{loc.name}</span>
                  <span className="font-mono text-slate-400">{loc.count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Stay Taxonomy Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-100">Short-Stay Reason Policy Config</h2>
          <div className="space-y-2">
            {taxonomy.stayReasons.map((reason) => (
              <div
                key={reason.code}
                className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs"
              >
                <div>
                  <p className="font-bold text-slate-200">{reason.label}</p>
                  <p className="text-slate-400 mt-0.5">{reason.code}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleReason(reason.code, reason.isActive)}
                  className={`px-3 py-1.5 rounded-md font-bold ${
                    reason.isActive
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}
                >
                  {reason.isActive ? 'Active' : 'Disabled'}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-100">Stay Duration Limit Config</h2>
          <div className="space-y-2">
            {taxonomy.stayDurations.map((dur) => (
              <div
                key={dur.code}
                className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs"
              >
                <div>
                  <p className="font-bold text-slate-200">{dur.label}</p>
                  <p className="text-slate-400 mt-0.5">
                    {dur.minNights}–{dur.maxNights} nights {dur.isCustom ? '(Custom range)' : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleDuration(dur.code, dur.isActive)}
                  className={`px-3 py-1.5 rounded-md font-bold ${
                    dur.isActive
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}
                >
                  {dur.isActive ? 'Active' : 'Disabled'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Property Types & Amenities Governance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-100">Property Types Taxonomy</h2>
          <div className="space-y-2">
            {taxonomy.propertyTypes.map((pt) => (
              <div
                key={pt.code}
                className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs"
              >
                <div>
                  <p className="font-bold text-slate-200">{pt.label}</p>
                  <p className="text-slate-400 mt-0.5 font-mono">{pt.code}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleTogglePropertyType(pt.code, pt.isActive)}
                  className={`px-3 py-1.5 rounded-md font-bold ${
                    pt.isActive
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}
                >
                  {pt.isActive ? 'Enabled' : 'Hidden'}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-100">Amenities Taxonomy</h2>
          <form onSubmit={handleCreateAmenity} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <input
              type="text"
              required
              placeholder="Amenity Name"
              value={newAmenity.name}
              onChange={(e) => setNewAmenity({ ...newAmenity, name: e.target.value })}
              className="sm:col-span-2 bg-slate-950 border border-slate-700 rounded-md px-3 py-2 text-xs text-slate-200"
            />
            <input
              type="text"
              required
              placeholder="code_key"
              value={newAmenity.code}
              onChange={(e) => setNewAmenity({ ...newAmenity, code: e.target.value })}
              className="bg-slate-950 border border-slate-700 rounded-md px-3 py-2 text-xs font-mono text-slate-200"
            />
            <button
              type="submit"
              disabled={savingTaxonomy}
              className="bg-emerald-700 hover:bg-emerald-600 text-white rounded-md px-3 py-2 text-xs font-bold disabled:opacity-50"
            >
              Add Amenity
            </button>
          </form>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {taxonomy.amenities.map((amenity) => (
              <div
                key={amenity.id}
                className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs"
              >
                <div>
                  <p className="font-bold text-slate-200">{amenity.name}</p>
                  <p className="text-slate-400 font-mono">
                    {amenity.code} • {amenity.category}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRenameAmenity(amenity.id, amenity.name)}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  Sync
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
