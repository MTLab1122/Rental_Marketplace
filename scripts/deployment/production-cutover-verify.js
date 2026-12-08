#!/usr/bin/env node
/**
 * Real Runtime Cutover & Readiness Verification Script
 * Executes live HTTP, SEO, security header, and API contract checks.
 */

const assert = require('node:assert/strict');

const API_BASE = (process.env.API_URL || 'http://localhost:4000').replace(/\/$/, '');
const WEB_BASE = (process.env.WEB_URL || 'http://localhost:3000').replace(/\/$/, '');
const ADMIN_BASE = (process.env.ADMIN_URL || 'http://localhost:3001').replace(/\/$/, '');

async function probe(name, fn) {
  try {
    const detail = await fn();
    process.stdout.write(`[PASS] ${name}: ${detail}\n`);
    return { name, ok: true, detail };
  } catch (err) {
    process.stderr.write(`[FAIL] ${name}: ${err?.message || String(err)}\n`);
    return { name, ok: false, detail: err?.message || String(err) };
  }
}

async function run() {
  const results = [];

  results.push(
    await probe('API Liveness (/health)', async () => {
      const res = await fetch(`${API_BASE}/health`);
      assert.equal(res.status, 200, `Expected 200, got ${res.status}`);
      const json = await res.json();
      const data = json?.data ?? json;
      assert.equal(data?.status, 'ok', 'Expected status ok');
      return `HTTP ${res.status} (status=${data.status})`;
    }),
  );

  results.push(
    await probe('API Onboarding Taxonomy (/api/v1/onboarding/config)', async () => {
      const res = await fetch(`${API_BASE}/api/v1/onboarding/config`);
      assert.equal(res.status, 200, `Expected 200, got ${res.status}`);
      const json = await res.json();
      const data = json?.data ?? json;
      assert.ok(
        Array.isArray(data.stayReasons) && data.stayReasons.length >= 9,
        'Missing stayReasons',
      );
      assert.ok(
        Array.isArray(data.stayDurations) && data.stayDurations.length >= 6,
        'Missing stayDurations',
      );
      assert.ok(
        Array.isArray(data.localities) && data.localities.length === 15,
        'Expected 15 Peshawar localities',
      );
      return `${data.stayReasons.length} stay reasons, ${data.stayDurations.length} stay durations, ${data.localities.length} localities`;
    }),
  );

  results.push(
    await probe('Admin Endpoint Auth Enforcement (/api/v1/reliability/slos)', async () => {
      const res = await fetch(`${API_BASE}/api/v1/reliability/slos`);
      assert.ok(res.status === 401 || res.status === 403, `Expected 401/403, got ${res.status}`);
      return `Unauthenticated access denied (HTTP ${res.status})`;
    }),
  );

  results.push(
    await probe('Web Homepage Hero & Clean DOM', async () => {
      const res = await fetch(`${WEB_BASE}/`);
      assert.equal(res.status, 200, `Expected 200, got ${res.status}`);
      const html = await res.text();
      assert.ok(
        html.includes('Find the right place for your stay in Peshawar'),
        'Missing approved hero headline',
      );
      assert.equal(html.includes('MOCK_PESHAWAR'), false, 'Mock catalog token leaked');
      return 'Approved hero copy verified cleanly';
    }),
  );

  results.push(
    await probe(
      'Web SEO Artifacts (robots.txt, sitemap.xml, manifest.webmanifest, logo.png)',
      async () => {
        for (const p of ['/robots.txt', '/sitemap.xml', '/manifest.webmanifest', '/logo.png']) {
          const res = await fetch(`${WEB_BASE}${p}`);
          assert.equal(res.status, 200, `${p} returned HTTP ${res.status}`);
        }
        return 'All 4 SEO & brand asset endpoints HTTP 200';
      },
    ),
  );

  results.push(
    await probe('Admin Console Shell (/login)', async () => {
      const res = await fetch(`${ADMIN_BASE}/login`);
      assert.equal(res.status, 200, `Expected 200, got ${res.status}`);
      return `HTTP ${res.status}`;
    }),
  );

  results.push(
    await probe('API Readiness Check (/ready)', async () => {
      const res = await fetch(`${API_BASE}/ready`);
      const json = await res.json().catch(() => null);
      const data = json?.data ?? json;
      if (res.status !== 200 || data?.checks?.database !== 'up' || data?.checks?.redis !== 'up') {
        throw new Error(
          `Infrastructure dependencies down (HTTP ${res.status}, checks=${JSON.stringify(data?.checks)})`,
        );
      }
      return `DB=${data.checks.database}, Redis=${data.checks.redis}`;
    }),
  );

  const failed = results.filter((r) => !r.ok);
  process.stdout.write(
    `\nSummary: ${results.length - failed.length}/${results.length} live probes passed.\n`,
  );
  if (failed.length > 0) {
    process.exit(1);
  }
}

run().catch((err) => {
  process.stderr.write(`Cutover verification error: ${err?.message || String(err)}\n`);
  process.exit(1);
});
