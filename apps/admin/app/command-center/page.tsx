'use client';

import React, { useState, useEffect } from 'react';
import {
  getCommandCenterMetricsAdmin,
  setCanaryTrafficAdmin,
  triggerEmergencyRollbackAdmin,
} from '../../lib/api';
import AdminModalPresence from '../../components/AdminModalPresence';

interface CertificationGateItem {
  id: string;
  name: string;
  status: string;
  detail: string;
}

export default function GoLiveCommandCenterPage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [canaryPct, setCanaryPct] = useState<number>(0);
  const [rollbackModal, setRollbackModal] = useState(false);
  const [rollbackReason, setRollbackReason] = useState('');
  const [rollingBack, setRollingBack] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const gates: CertificationGateItem[] = Array.isArray(metrics?.certificationGates)
    ? metrics.certificationGates
    : [
        {
          id: 'gate-api',
          name: 'API Telemetry & Health Probe',
          status: metrics ? 'VERIFIED' : 'PENDING',
          detail: metrics
            ? 'Live metrics received from admin telemetry endpoint'
            : 'Telemetry endpoint unavailable or unauthenticated',
        },
        {
          id: 'gate-db',
          name: 'PostgreSQL & Redis Readiness',
          status:
            metrics?.dbConnections && metrics.dbConnections !== '0 / 0' ? 'VERIFIED' : 'UNVERIFIED',
          detail: metrics?.dbConnections
            ? `Connections reported: ${metrics.dbConnections}`
            : 'No verified database telemetry reported',
        },
        {
          id: 'gate-dlq',
          name: 'Dead-Letter Queue Backlog',
          status: metrics && Number(metrics.dlqCount ?? 0) === 0 ? 'CLEAR' : 'CHECK_REQUIRED',
          detail: `DLQ count: ${metrics?.dlqCount ?? 'unknown'}`,
        },
      ];

  const fetchMetrics = async () => {
    try {
      setError(null);
      const data = await getCommandCenterMetricsAdmin();
      setMetrics(data);
      if (typeof data?.canaryPercentage === 'number') {
        setCanaryPct(data.canaryPercentage);
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to load command-center telemetry.');
      setMetrics(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateCanary = async (pct: number) => {
    try {
      setError(null);
      await setCanaryTrafficAdmin(pct);
      setCanaryPct(pct);
      setActionMessage(`Canary traffic allocation updated to ${pct}%.`);
      setTimeout(() => setActionMessage(null), 4000);
    } catch (err: any) {
      setError(err?.message || 'Failed to update canary traffic percentage.');
    }
  };

  const handleExecuteRollback = async (e: React.FormEvent) => {
    e.preventDefault();
    setRollingBack(true);
    try {
      setError(null);
      await triggerEmergencyRollbackAdmin(rollbackReason);
      setCanaryPct(0);
      setRollbackModal(false);
      setActionMessage('Emergency rollback recorded on backend command-center.');
      setTimeout(() => setActionMessage(null), 6000);
    } catch (err: any) {
      setError(err?.message || 'Rollback request failed.');
    } finally {
      setRollingBack(false);
    }
  };

  const passedGates = gates.filter(
    (g) => g.status === 'VERIFIED' || g.status === 'CLEAR' || g.status === 'PASSED',
  ).length;

  return (
    <div className="p-8 space-y-8 bg-slate-950 text-slate-100 min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <span className={`w-3 h-3 rounded-sm ${metrics ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            <h1 className="text-2xl font-bold tracking-tight text-white">Go-Live Command Center</h1>
            <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-slate-800 text-slate-200 border border-slate-700">
              {metrics ? 'TELEMETRY CONNECTED' : 'TELEMETRY OFFLINE'}
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Live backend telemetry, error budget gates, and canary traffic control.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setRollbackModal(true)}
            className="bg-red-950 hover:bg-red-900 text-red-300 border border-red-700 font-bold px-4 py-2 rounded-xl text-xs transition"
          >
            Emergency Rollback
          </button>
          <button
            type="button"
            onClick={fetchMetrics}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-2 rounded-xl text-xs font-semibold"
          >
            Refresh Telemetry
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="bg-rose-950/70 border border-rose-700 text-rose-200 p-4 rounded-xl text-xs font-semibold"
        >
          {error}
        </div>
      )}

      {actionMessage && (
        <div className="bg-emerald-950/80 border border-emerald-600 text-emerald-200 p-4 rounded-xl text-sm font-semibold">
          {actionMessage}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            API Availability
          </span>
          <div className="text-2xl font-extrabold text-emerald-400 mt-1">
            {loading ? '...' : (metrics?.apiAvailability ?? 'N/A')}
          </div>
          <span className="text-[10px] text-slate-400 font-medium">SLO Target: 99.9%</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            p95 Search Latency
          </span>
          <div className="text-2xl font-extrabold text-white mt-1">
            {loading ? '...' : (metrics?.p95SearchLatency ?? 'N/A')}
          </div>
          <span className="text-[10px] text-slate-400 font-medium">SLO Target: &lt; 500 ms</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Critical Error Rate
          </span>
          <div className="text-2xl font-extrabold text-emerald-400 mt-1">
            {loading ? '...' : (metrics?.errorRate ?? 'N/A')}
          </div>
          <span className="text-[10px] text-slate-400 font-medium">SLO Target: &lt; 0.1%</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Live WebSockets
          </span>
          <div className="text-2xl font-extrabold text-blue-400 mt-1">
            {loading ? '...' : (metrics?.activeWebSockets ?? 0)}
          </div>
          <span className="text-[10px] text-slate-400 font-medium">Active sessions</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            DB Connections
          </span>
          <div className="text-2xl font-extrabold text-slate-200 mt-1">
            {loading ? '...' : (metrics?.dbConnections ?? 'N/A')}
          </div>
          <span className="text-[10px] text-slate-400 font-medium">Pool status</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Outbox / DLQ Lag
          </span>
          <div className="text-2xl font-extrabold text-emerald-400 mt-1">
            {loading ? '...' : `${metrics?.queueBacklog ?? 0} / ${metrics?.dlqCount ?? 0}`}
          </div>
          <span className="text-[10px] text-slate-400 font-medium">Dead-letter queue</span>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-base text-white">Canary Traffic Routing</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Configured traffic allocation weight reported by backend controls.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {[5, 25, 50, 100].map((step) => (
              <button
                key={step}
                type="button"
                onClick={() => handleUpdateCanary(step)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  canaryPct === step
                    ? 'bg-emerald-600 text-white shadow-lg'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {step}% {step === 100 ? 'GA' : 'Canary'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs font-bold text-slate-300 mb-1">
            <span>Progressive Rollout Weight: {canaryPct}%</span>
            <span>{canaryPct === 100 ? 'Full Allocation' : 'Staged Allocation'}</span>
          </div>
          <div className="w-full bg-slate-800 h-3 rounded-sm overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-sm transition-all duration-500"
              style={{ width: `${canaryPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex justify-between items-center pb-2 border-b border-slate-800">
          <div>
            <h3 className="font-bold text-base text-white">Runtime Readiness Checks</h3>
            <p className="text-xs text-slate-400">
              Live status verified from backend telemetry response.
            </p>
          </div>
          <span className="px-3 py-1 rounded-md text-xs font-extrabold bg-slate-800 text-slate-200 border border-slate-700">
            {passedGates} / {gates.length} VERIFIED
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {gates.map((g) => (
            <div
              key={g.id}
              className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 flex items-start justify-between gap-3"
            >
              <div>
                <div className="font-bold text-sm text-slate-100">{g.name}</div>
                <p className="text-xs text-slate-400 mt-1">{g.detail}</p>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-200 border border-slate-700">
                {g.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      <AdminModalPresence open={rollbackModal}>
        {rollbackModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-slate-900 border border-red-800 rounded-2xl max-w-md w-full p-6 text-slate-100 shadow-2xl space-y-4">
              <div className="flex items-center gap-3 text-red-400">
                <h3 className="font-extrabold text-lg text-white">Trigger Emergency Rollback</h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                This submits a rollback instruction to the admin API and sets canary weight to 0%.
              </p>

              <form onSubmit={handleExecuteRollback} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">
                    Reason for Rollback
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={rollbackReason}
                    onChange={(e) => setRollbackReason(e.target.value)}
                    placeholder="Describe runtime threshold breach or incident ticket..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setRollbackModal(false)}
                    className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={rollingBack}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold disabled:opacity-50"
                  >
                    {rollingBack ? 'Submitting...' : 'Confirm Rollback'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </AdminModalPresence>
    </div>
  );
}
