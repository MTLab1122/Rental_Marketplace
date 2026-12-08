'use client';

import React, { useState, useEffect } from 'react';
import { getCommercialOverviewAdmin } from '../../lib/api';

export default function AdminRevenuePage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOverview = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getCommercialOverviewAdmin();
      setData(res);
    } catch (err: any) {
      setError(err?.message || 'Failed to load commercial revenue data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const mrr = Number(data?.mrr ?? 0);
  const arr = Number(data?.arr ?? mrr * 12);
  const totalSubscribers = Number(data?.activeSubscribers ?? 0);
  const totalInvoiced = Number(data?.totalInvoicedPkr ?? 0);
  const arpl = totalSubscribers > 0 ? Math.round(mrr / totalSubscribers) : 0;

  const revenueStreams: Array<{ label: string; amountPkr: number; pct: number; color: string }> =
    Array.isArray(data?.streamBreakdown) ? data.streamBreakdown : [];
  const localityRevenue: Array<{ name: string; share: string; amountPkr: number; color: string }> =
    Array.isArray(data?.localityBreakdown) ? data.localityBreakdown : [];

  return (
    <div className="p-8 space-y-8 bg-slate-950 text-slate-100 min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Commercial Revenue Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time billing ledger performance, active landlord plans, and Peshawar sector totals.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchOverview}
          className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-2 rounded-xl text-xs font-semibold"
        >
          Refresh Metrics
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="bg-red-900/30 border border-red-700 text-red-300 p-4 rounded-xl text-sm"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Monthly Recurring (MRR)
          </span>
          <div className="text-2xl font-extrabold text-white mt-1">
            {loading ? '...' : `PKR ${mrr.toLocaleString()}`}
          </div>
          <span className="text-[11px] text-slate-400 font-medium mt-1 block">
            Recorded active subscriptions
          </span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Annualized Run Rate (ARR)
          </span>
          <div className="text-2xl font-extrabold text-white mt-1">
            {loading ? '...' : `PKR ${arr.toLocaleString()}`}
          </div>
          <span className="text-[11px] text-slate-400 font-medium mt-1 block">
            Projected annualized PKR
          </span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Active Subscribed Landlords
          </span>
          <div className="text-2xl font-extrabold text-emerald-400 mt-1">
            {loading ? '...' : totalSubscribers}
          </div>
          <span className="text-[11px] text-slate-400 font-medium mt-1 block">
            Pro & Agency tiers
          </span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Avg Rev Per Landlord (ARPL)
          </span>
          <div className="text-2xl font-extrabold text-sky-400 mt-1">
            {loading ? '...' : `PKR ${arpl.toLocaleString()}`}
          </div>
          <span className="text-[11px] text-slate-400 font-medium mt-1 block">
            Monthly blended yield
          </span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Total Invoiced (Cumulative)
          </span>
          <div className="text-2xl font-extrabold text-white mt-1">
            {loading ? '...' : `PKR ${totalInvoiced.toLocaleString()}`}
          </div>
          <span className="text-[11px] text-slate-400 font-medium mt-1 block">
            Paid database invoices
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="font-bold text-base text-white">Monetization Stream Mix</h3>
          <p className="text-xs text-slate-400">
            Recorded share across landlord subscriptions, boosts, and locality placements.
          </p>

          {revenueStreams.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl">
              No commercial invoice records recorded yet.
            </div>
          ) : (
            <div className="space-y-4 pt-2">
              {revenueStreams.map((stream) => (
                <div key={stream.label}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-slate-300">{stream.label}</span>
                    <span className="text-white font-mono">
                      {stream.pct}% (PKR {Number(stream.amountPkr).toLocaleString()})
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 h-2.5 rounded-sm overflow-hidden">
                    <div
                      className={`${stream.color || 'bg-emerald-500'} h-full rounded-sm`}
                      style={{ width: `${Math.min(100, Math.max(0, stream.pct))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="font-bold text-base text-white">Revenue by Peshawar Locality</h3>
          <p className="text-xs text-slate-400">
            Actual recorded invoice concentration across verified Peshawar sectors.
          </p>

          {localityRevenue.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl">
              No locality-attributed invoices recorded yet.
            </div>
          ) : (
            <div className="space-y-3 pt-2 text-xs">
              {localityRevenue.map((loc) => (
                <div
                  key={loc.name}
                  className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-2.5 h-2.5 rounded-sm ${loc.color || 'bg-emerald-500'}`} />
                    <span className="font-semibold text-slate-200">{loc.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-white font-mono block">
                      PKR {Number(loc.amountPkr).toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-400">{loc.share} share</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
