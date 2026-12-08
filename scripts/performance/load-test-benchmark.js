#!/usr/bin/env node
/**
 * Real Concurrent HTTP Latency Benchmark Runner
 * Measures actual p50/p95 latencies against local/staging API and Web endpoints.
 */

const API_BASE = (process.env.API_URL || 'http://localhost:4000').replace(/\/$/, '');
const WEB_BASE = (process.env.WEB_URL || 'http://localhost:3000').replace(/\/$/, '');

const TARGETS = [
  {
    name: 'API Health Probe',
    url: `${API_BASE}/health`,
    requests: 40,
    concurrency: 10,
    p95TargetMs: 250,
  },
  {
    name: 'API Onboarding Taxonomy Config',
    url: `${API_BASE}/api/v1/onboarding/config`,
    requests: 40,
    concurrency: 10,
    p95TargetMs: 400,
  },
  {
    name: 'API Recommendations Gate Check',
    url: `${API_BASE}/api/v1/onboarding/recommendations?limit=6`,
    requests: 30,
    concurrency: 10,
    p95TargetMs: 400,
  },
  {
    name: 'Web Landing SSR Response',
    url: `${WEB_BASE}/`,
    requests: 30,
    concurrency: 10,
    p95TargetMs: 500,
  },
  {
    name: 'Web Properties Directory SSR',
    url: `${WEB_BASE}/properties`,
    requests: 20,
    concurrency: 5,
    p95TargetMs: 800,
  },
];

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[idx];
}

async function runScenario(target) {
  // Single warmup request before timed steady-state burst
  try {
    const w = await fetch(target.url, { cache: 'no-store' });
    await w.arrayBuffer();
  } catch {
    // Error will be recorded in timed run if endpoint unreachable
  }

  const latencies = [];
  let errors = 0;
  let completed = 0;

  async function worker() {
    while (true) {
      const idx = completed++;
      if (idx >= target.requests) break;
      const start = performance.now();
      try {
        const res = await fetch(target.url, { cache: 'no-store' });
        await res.arrayBuffer();
        const elapsed = performance.now() - start;
        if (res.status >= 500) errors++;
        else latencies.push(elapsed);
      } catch {
        errors++;
      }
    }
  }

  await Promise.all(Array.from({ length: target.concurrency }, () => worker()));
  latencies.sort((a, b) => a - b);

  const p50 = Math.round(percentile(latencies, 50));
  const p95 = Math.round(percentile(latencies, 95));
  const ok = errors === 0 && latencies.length > 0 && p95 <= target.p95TargetMs;

  process.stdout.write(
    `${target.name.padEnd(36)} n=${String(target.requests).padEnd(4)} err=${String(errors).padEnd(3)} p50=${String(p50).padEnd(4)}ms p95=${String(p95).padEnd(4)}ms (target <${target.p95TargetMs}ms) [${ok ? 'PASS' : 'FAIL'}]\n`,
  );
  return ok;
}

async function main() {
  let allPass = true;
  for (const target of TARGETS) {
    const ok = await runScenario(target);
    if (!ok) allPass = false;
  }
  process.exit(allPass ? 0 : 1);
}

main().catch((err) => {
  process.stderr.write(`Benchmark error: ${err?.message || String(err)}\n`);
  process.exit(1);
});
