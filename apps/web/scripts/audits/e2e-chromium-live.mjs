import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';

const CHROME_PATH =
  process.env['CHROME_BIN'] ||
  path.join(
    process.env['LOCALAPPDATA'] || '',
    'ms-playwright',
    'chromium-1248',
    'chrome-win64',
    'chrome.exe',
  );

if (!fs.existsSync(CHROME_PATH)) {
  console.error(`Headless Chromium binary not found at ${CHROME_PATH}`);
  process.exit(1);
}

const USER_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'rp-e2e-chrome-'));

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : 9235;
      srv.close(() => resolve(port));
    });
  });
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.errors = [];
    this.failedRequests = [];

    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });

    this.ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data.toString());
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method === 'Runtime.exceptionThrown') {
        const desc = msg.params?.exceptionDetails?.exception?.description || 'Runtime exception';
        this.errors.push(desc);
      } else if (msg.method === 'Network.responseReceived') {
        const status = msg.params?.response?.status;
        const url = msg.params?.response?.url || '';
        if (status >= 500 && !url.includes('ready')) {
          this.failedRequests.push(`${status} ${url}`);
        }
      }
    });
  }

  async send(method, params = {}) {
    await this.ready;
    const id = this.nextId++;
    const promise = new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error(`CDP timeout on ${method}`));
        }
      }, 90000);
    });
    this.ws.send(JSON.stringify({ id, method, params }));
    return promise;
  }

  async evaluate(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res?.exceptionDetails) {
      throw new Error(
        res.exceptionDetails.exception?.description || res.exceptionDetails.text || 'Eval failed',
      );
    }
    return res?.result?.value;
  }

  async waitFor(fnExpr, timeoutMs = 90000) {
    const started = Date.now();
    while (Date.now() - started < timeoutMs) {
      const val = await this.evaluate(fnExpr);
      if (val) return val;
      await new Promise((r) => setTimeout(r, 200));
    }
    const textSnippet = await this.evaluate('document.body ? document.body.innerText.slice(0, 400) : ""');
    const url = await this.evaluate('location.href');
    throw new Error(`Timeout waiting for ${fnExpr} at ${url}. Body: ${textSnippet}`);
  }

  async navigate(url) {
    await this.send('Page.navigate', { url });
    await this.waitFor('document.readyState === "complete"');
    await new Promise((r) => setTimeout(r, 500));
  }

  close() {
    try {
      this.ws.close();
    } catch { }
  }
}

async function run() {
  const CDP_PORT = await getFreePort();
  const chrome = spawn(
    CHROME_PATH,
    [
      '--headless=new',
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${USER_DATA_DIR}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu',
      'about:blank',
    ],
    { stdio: 'ignore' },
  );

  let client = null;
  try {
    let pageWs = null;
    for (let i = 0; i < 40; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
        const pages = await res.json();
        const target = pages.find((p) => p.type === 'page');
        if (target?.webSocketDebuggerUrl) {
          pageWs = target.webSocketDebuggerUrl;
          break;
        }
      } catch { }
      await new Promise((r) => setTimeout(r, 250));
    }
    assert.ok(pageWs, 'Unable to attach to headless Chromium CDP endpoint');

    client = new CdpClient(pageWs);
    await client.send('Page.enable');
    await client.send('Runtime.enable');
    await client.send('Network.enable');
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });

    // 1. Welcome Gateway & Hidden Listings Verification
    await client.navigate('http://localhost:3000/');
    await client.waitFor(
      'document.body.innerText.includes("Find the right place for your stay in Peshawar")',
    );
    const initialOverflowDesktop = await client.evaluate(
      'document.documentElement.scrollWidth > window.innerWidth',
    );
    assert.equal(initialOverflowDesktop, false, 'Desktop homepage should have zero horizontal overflow');
    const preIntentListings = await client.evaluate(
      'document.body.innerText.includes("Why recommended") || document.body.innerText.includes("PKR 15,000")',
    );
    assert.equal(preIntentListings, false, 'Listings must stay hidden before primary intent selection');

    // Mobile 375x812 check on Welcome Gateway
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 812,
      deviceScaleFactor: 2,
      mobile: true,
    });
    const initialOverflowMobile = await client.evaluate(
      'document.documentElement.scrollWidth > window.innerWidth',
    );
    assert.equal(initialOverflowMobile, false, 'Mobile 375px welcome gateway should have zero overflow');
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });

    // 2. Landlord branch check
    await client.evaluate(
      'document.querySelector("[data-testid=welcome-choice-landlord]").click()',
    );
    await client.waitFor('location.pathname === "/for-landlords"');
    const hasFake7Days = await client.evaluate('document.body.innerText.includes("< 7 Days")');
    assert.equal(hasFake7Days, false, 'For-landlords page should not display fake average match stats');

    // 3. Job Holder Renter Flow -> Female-Only -> Consent -> Preferences -> Recommendations
    await client.navigate('http://localhost:3000/onboarding/welcome');
    await client.waitFor('Boolean(document.querySelector("[data-testid=welcome-choice-renter]"))');
    await client.evaluate(
      'document.querySelector("[data-testid=welcome-choice-renter]").click()',
    );
    await client.waitFor('location.pathname === "/onboarding/renter"');
    await client.waitFor('Boolean(document.querySelector("[data-testid=renter-category-JOB_HOLDER]"))');
    await client.evaluate(
      'document.querySelector("[data-testid=renter-category-JOB_HOLDER]").click()',
    );
    await client.waitFor('location.pathname === "/onboarding/professional"');
    await client.waitFor(
      'document.body.innerText.includes("Which accommodation type do you need?") && Boolean(document.querySelector("[data-testid=gender-pref-FEMALE_ONLY]"))',
    );
    await client.evaluate(
      'document.querySelector("[data-testid=gender-pref-FEMALE_ONLY]").click()',
    );
    await client.waitFor('location.pathname === "/onboarding/preferences"');
    await client.waitFor(
      'document.body.innerText.includes("We use your preferences to show relevant rental options. You can update or delete your preferences at any time.")',
    );

    // Grant consent & wait for React state commit before advancing stages
    await client.evaluate(`(() => {
      const cb = document.getElementById("onboarding-consent-checkbox");
      if (cb && !cb.checked) cb.click();
      const setNative = (el, val) => {
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        setter.call(el, val);
        el.dispatchEvent(new Event("input", { bubbles: true }));
      };
      const rent = document.getElementById("pref-monthly-rent");
      if (rent) setNative(rent, "50000");
    })()`);
    await client.waitFor('document.getElementById("onboarding-consent-checkbox").checked === true');
    await new Promise((r) => setTimeout(r, 300));

    const expectedStageHeadings = ['Part 2', 'Part 3', 'Part 4'];
    for (let step = 0; step < 3; step++) {
      await client.evaluate(`(() => {
        const btns = Array.from(document.querySelectorAll("button"));
        const nextBtn = btns.find(b => b.textContent.includes("Save and continue"));
        if (nextBtn) nextBtn.click();
      })()`);
      await client.waitFor(
        `(() => { const active = document.querySelector("[aria-current=step]"); return active && active.textContent.includes("${expectedStageHeadings[step]}"); })()`,
      );
    }

    await client.waitFor('Boolean(document.querySelector("[data-testid=save-preferences-submit]"))');
    await client.evaluate(
      'document.querySelector("[data-testid=save-preferences-submit]").click()',
    );
    await client.waitFor('location.pathname === "/onboarding/review"');
    await client.waitFor('Boolean(document.querySelector("[data-testid=review-view-matches-btn]"))');
    await client.evaluate(
      'document.querySelector("[data-testid=review-view-matches-btn]").click()',
    );
    await client.waitFor(
      'location.pathname === "/onboarding/complete" && document.body.textContent.includes("Matches for Job holder or working professional") && (document.body.textContent.includes("No properties matched every strict filter") || /why recommended/i.test(document.body.textContent))',
    );
    const hasMockRental = await client.evaluate(
      '/MOCK_PESHAWAR|mock-jwt-token|demo-jwt-token|unsplash\\.com/i.test(document.body.innerHTML)',
    );
    assert.equal(hasMockRental, false, 'Recommendations must never render dummy catalog or mock assets');
    const hasMatchPct = await client.evaluate('/%\\s*Match/i.test(document.body.textContent)');
    assert.equal(hasMatchPct, false, 'Recommendations must never show black-box % Match badges');
    const leakedStudent = await client.evaluate('document.body.textContent.includes("Students Only")');
    assert.equal(leakedStudent, false, 'Job holder feed must never show Students Only properties');

    // 4. Short-Stay Reason (Other validation) + Custom Duration + 3 Nights
    await client.navigate('http://localhost:3000/onboarding/short-stay/reason');
    await client.waitFor('Boolean(document.getElementById("stay-reason-OTHER_VALID_REASON"))');
    await client.evaluate('document.getElementById("stay-reason-OTHER_VALID_REASON").click()');
    await client.waitFor('Boolean(document.getElementById("custom-reason-explanation"))');
    await client.evaluate(`(() => {
      const ta = document.getElementById("custom-reason-explanation");
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
      setter.call(ta, "spam");
      ta.dispatchEvent(new Event("input", { bubbles: true }));
      document.querySelector("form button[type=submit]").click();
    })()`);
    await client.waitFor('Boolean(document.querySelector("[role=alert]"))');
    assert.equal(
      await client.evaluate('location.pathname'),
      '/onboarding/short-stay/reason',
      'Invalid abusive Other reason must stay on reason page with alert',
    );

    await client.evaluate(`(() => {
      const ta = document.getElementById("custom-reason-explanation");
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
      setter.call(ta, "Scheduled medical appointment at Hayatabad Medical Complex");
      ta.dispatchEvent(new Event("input", { bubbles: true }));
      ta.dispatchEvent(new Event("change", { bubbles: true }));
    })()`);
    await new Promise((r) => setTimeout(r, 150));
    await client.evaluate('document.querySelector("form button[type=submit]").click()');
    await client.waitFor('location.pathname === "/onboarding/short-stay/duration"');
    await client.waitFor('Boolean(document.querySelector("[data-testid=duration-CUSTOM]"))');
    await client.evaluate('document.querySelector("[data-testid=duration-CUSTOM]").click()');
    await client.waitFor('Boolean(document.getElementById("stay-end-date"))');

    const startDate = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
    const endDate = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);
    await client.evaluate(`(() => {
      const setNative = (el, val) => {
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        setter.call(el, val);
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      };
      setNative(document.getElementById("stay-start-date"), "${startDate}");
      setNative(document.getElementById("stay-end-date"), "${endDate}");
    })()`);
    await client.waitFor('document.getElementById("stay-nights")?.value === "3"');
    await new Promise((r) => setTimeout(r, 150));
    await client.evaluate('document.querySelector("form button[type=submit]").click()');
    await client.waitFor('location.pathname === "/onboarding/preferences"');

    // 5. Export & Withdraw Consent + Check localStorage cleanliness
    await client.navigate('http://localhost:3000/onboarding/review');
    await client.waitFor('document.body.textContent.includes("Export preference data (JSON)")');
    await client.evaluate(`(() => {
      const btn = Array.from(document.querySelectorAll("button")).find(b => b.textContent.includes("Export preference data"));
      if (btn) btn.click();
    })()`);
    await client.waitFor('Boolean(document.querySelector("pre"))');

    await client.evaluate(`(() => {
      const btn = Array.from(document.querySelectorAll("button")).find(b => b.textContent.includes("Withdraw consent"));
      if (btn) btn.click();
    })()`);
    await client.waitFor('document.body.textContent.includes("Consent withdrawn")');

    await client.navigate('http://localhost:3000/onboarding/complete');
    await client.waitFor(
      'document.body.textContent.includes("Complete onboarding and personalization consent to see matches")',
    );

    const lsKeys = await client.evaluate('Object.keys(window.localStorage)');
    assert.equal(
      lsKeys.some((k) => k.toLowerCase().includes('preference') || k.toLowerCase().includes('shortstay')),
      false,
      `Private preferences must never live in localStorage (found: ${lsKeys.join(', ')})`,
    );

    // 6. Category Filtered Search
    await client.navigate('http://localhost:3000/properties?category=FAMILY');
    await client.waitFor('/families only feed/i.test(document.body.textContent)');
    await client.navigate('http://localhost:3000/properties?category=STUDENT');
    await client.waitFor('/students only feed/i.test(document.body.textContent)');

    // 7. Admin Onboarding Analytics & Discovery Console
    await client.navigate('http://localhost:3001/onboarding-analytics');
    await client.waitFor(
      'document.body.textContent.includes("Personalized Onboarding & Stay-Purpose Analytics")',
    );
    await client.navigate('http://localhost:3001/analytics');
    await client.waitFor('document.body.textContent.includes("JOB HOLDERS ONLY")');

    assert.equal(client.errors.length, 0, `Unexpected browser runtime exceptions: ${client.errors.join('; ')}`);
    assert.equal(
      client.failedRequests.length,
      0,
      `Unexpected 5xx responses: ${client.failedRequests.join('; ')}`,
    );

    console.log('✓ PASS: All live Chromium E2E checks passed (web :3000 & admin :3001, desktop 1280px & mobile 375px, zero console/5xx errors).');
  } finally {
    if (client) client.close();
    try {
      chrome.kill('SIGKILL');
    } catch { }
    try {
      fs.rmSync(USER_DATA_DIR, { recursive: true, force: true });
    } catch { }
  }
}

run().catch((err) => {
  console.error('Live Chromium E2E failed:', err);
  process.exit(1);
});
