'use client';

import React, { useEffect, useState } from 'react';
import { getAdminAnalytics, getAdminTrends } from '../../lib/api';

export default function AnalyticsDashboardPage() {
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [trends, setTrends] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [analyticsData, trendsData] = await Promise.all([
        getAdminAnalytics(),
        getAdminTrends(),
      ]);
      setAnalytics(analyticsData);
      setTrends(trendsData?.daily || []);
    } catch (err: any) {
      setError(
        err?.message ||
          'Unable to load analytics right now. Sign in as an admin to view live telemetry.',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400">Loading real-time platform analytics...</div>
    );
  }

  const userStats = analytics?.users || {};
  const propStats = analytics?.properties || {};
  const commStats = analytics?.communications || {};

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            Peshawar Operational Analytics
          </h1>
          <p className="text-sm text-slate-400">
            Real-time telemetry, marketplace liquidity, moderation SLA, and 30-day activity trends
          </p>
        </div>
        <button
          onClick={loadData}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg border border-slate-700 transition"
        >
          Refresh Telemetry
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-amber-700/60 bg-amber-950/40 text-amber-200 text-xs"
        >
          {error}
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-xs uppercase font-semibold text-slate-400">Active Listings</p>
          <p className="text-3xl font-extrabold text-sky-400 mt-2">{propStats.available || 0}</p>
          <p className="text-xs text-slate-400 mt-1">Available across Peshawar</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-xs uppercase font-semibold text-slate-400">Inquiry Volume</p>
          <p className="text-3xl font-extrabold text-emerald-400 mt-2">
            {commStats.totalInquiries || 0}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {commStats.totalMessages || 0} messages exchanged
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-xs uppercase font-semibold text-slate-400">Moderation SLA</p>
          <p className="text-3xl font-extrabold text-amber-400 mt-2">
            {analytics?.moderationSlaHours !== undefined
              ? `${analytics.moderationSlaHours}h`
              : '0h'}
          </p>
          <p className="text-xs text-slate-400 mt-1">Average review response time</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-xs uppercase font-semibold text-slate-400">Search-to-Inquiry Rate</p>
          <p className="text-3xl font-extrabold text-sky-400 mt-2">
            {analytics?.conversionRate !== undefined ? `${analytics.conversionRate}%` : '0%'}
          </p>
          <p className="text-xs text-slate-400 mt-1">Marketplace liquidity metric</p>
        </div>
      </div>

      {/* Segregated Users & Listings Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* User Base Breakdown */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            Registered User Distribution
          </h2>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-sky-400">Student Tenants</span>
                <span className="text-white">{userStats.studentTenants || 0}</span>
              </div>
              <div className="w-full bg-slate-950 rounded-sm h-2 overflow-hidden border border-slate-800">
                <div
                  className="bg-sky-500 h-2 rounded-sm"
                  style={{
                    width: `${
                      userStats.total
                        ? Math.min(
                            100,
                            Math.round(((userStats.studentTenants || 0) / userStats.total) * 100),
                          )
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-emerald-400">Family Tenants</span>
                <span className="text-white">{userStats.familyTenants || 0}</span>
              </div>
              <div className="w-full bg-slate-950 rounded-sm h-2 overflow-hidden border border-slate-800">
                <div
                  className="bg-emerald-500 h-2 rounded-sm"
                  style={{
                    width: `${
                      userStats.total
                        ? Math.min(
                            100,
                            Math.round(((userStats.familyTenants || 0) / userStats.total) * 100),
                          )
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-teal-400">Verified Landlords</span>
                <span className="text-white">{userStats.verifiedLandlords || 0}</span>
              </div>
              <div className="w-full bg-slate-950 rounded-sm h-2 overflow-hidden border border-slate-800">
                <div
                  className="bg-teal-500 h-2 rounded-sm"
                  style={{
                    width: `${
                      userStats.total
                        ? Math.min(
                            100,
                            Math.round(
                              ((userStats.verifiedLandlords || 0) / userStats.total) * 100,
                            ),
                          )
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Listing Eligibility Breakdown */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            Listing Eligibility Segregation
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
              <span className="text-xs uppercase font-bold text-sky-400">STUDENTS ONLY</span>
              <p className="text-2xl font-extrabold text-white mt-1">
                {propStats.byEligibility?.STUDENTS_ONLY || 0}
              </p>
              <p className="text-xs text-slate-500 mt-1">Single/shared rooms, hostels</p>
            </div>
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
              <span className="text-xs uppercase font-bold text-emerald-400">FAMILIES ONLY</span>
              <p className="text-2xl font-extrabold text-white mt-1">
                {propStats.byEligibility?.FAMILIES_ONLY || 0}
              </p>
              <p className="text-xs text-slate-500 mt-1">Houses, portions, apartments</p>
            </div>
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
              <span className="text-xs uppercase font-bold text-teal-400">JOB HOLDERS ONLY</span>
              <p className="text-2xl font-extrabold text-white mt-1">
                {propStats.byEligibility?.JOB_HOLDERS_ONLY || 0}
              </p>
              <p className="text-xs text-slate-500 mt-1">Working-professional units</p>
            </div>
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
              <span className="text-xs uppercase font-bold text-amber-400">SHORT STAY ONLY</span>
              <p className="text-2xl font-extrabold text-white mt-1">
                {propStats.byEligibility?.SHORT_STAY_ONLY || 0}
              </p>
              <p className="text-xs text-slate-500 mt-1">Verified 1–90 night stays</p>
            </div>
          </div>
          <div className="text-xs text-slate-400 bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
            Strict category isolation guarantees 0 cross-visibility across Student, Family, Working
            Professional, and Short-Stay listings.
          </div>
        </div>
      </div>

      {/* 30-Day Activity Trends */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          30-Day Platform Velocity
        </h2>
        {trends.length === 0 ? (
          <div className="py-12 text-center text-slate-500">No trend data recorded yet.</div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center text-xs text-slate-400 font-semibold border-b border-slate-800 pb-2">
              <span className="w-28">Date</span>
              <span className="w-24 text-right">Views</span>
              <span className="w-24 text-right">Inquiries</span>
              <span className="w-24 text-right">New Listings</span>
              <span className="flex-1 ml-6">Activity Sparkline</span>
            </div>
            {trends.slice(-10).map((t, idx) => (
              <div
                key={idx}
                className="flex items-center text-xs text-slate-300 py-1.5 hover:bg-slate-800/40 px-2 rounded"
              >
                <span className="w-28 font-mono text-slate-400">{t.date}</span>
                <span className="w-24 text-right font-mono text-sky-400">{t.views}</span>
                <span className="w-24 text-right font-mono text-emerald-400">{t.inquiries}</span>
                <span className="w-24 text-right font-mono text-amber-400">{t.listings}</span>
                <div className="flex-1 ml-6 flex items-center gap-1">
                  <div
                    className="h-2 bg-sky-500 rounded-sm"
                    style={{ width: `${Math.min(150, (t.views || 0) * 4 + 4)}px` }}
                  />
                  <div
                    className="h-2 bg-emerald-500 rounded-sm"
                    style={{ width: `${Math.min(100, (t.inquiries || 0) * 10 + 4)}px` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
