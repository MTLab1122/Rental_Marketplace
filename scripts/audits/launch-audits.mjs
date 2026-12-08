#!/usr/bin/env node
/**
 * PeshawarRent Production Launch Audit Runner
 * Deterministic verification across dummy-data, placeholders, claims, images,
 * security invariants, SEO coverage, deployment config, DB, and mobile.
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync, spawnSync } from 'node:child_process';

const ROOT = process.cwd();
const subcommand = process.argv[2] || 'launch-readiness';

function walkFiles(dir, exts, { skipTests = true } = {}) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (
      entry.name === 'node_modules' ||
      entry.name === '.next' ||
      entry.name === 'dist' ||
      entry.name === 'build' ||
      entry.name === '.dart_tool' ||
      entry.name === 'coverage'
    ) {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (skipTests && (entry.name === 'test' || entry.name === 'tests' || entry.name === 'audits')) {
        continue;
      }
      results.push(...walkFiles(full, exts, { skipTests }));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      if (skipTests && /\.(spec|test)\.(ts|tsx|js|mjs|dart)$/.test(entry.name)) {
        continue;
      }
      results.push(full);
    }
  }
  return results;
}

function scanPatterns(files, checks) {
  const findings = [];
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split(/\r?\n/);
    for (let idx = 0; idx < lines.length; idx++) {
      const line = lines[idx];
      for (const check of checks) {
        if (check.ignoreFile && check.ignoreFile.test(file)) continue;
        if (check.regex.test(line)) {
          if (check.ignore && check.ignore.test(line)) continue;
          findings.push({
            rule: check.name,
            file: path.relative(ROOT, file).replace(/\\/g, '/'),
            line: idx + 1,
            snippet: line.trim().slice(0, 120),
          });
        }
      }
    }
  }
  return findings;
}

function printFindings(title, findings) {
  process.stdout.write(`\n=== AUDIT: ${title} ===\n`);
  if (findings.length === 0) {
    process.stdout.write(`[PASS] 0 violations found.\n`);
    return true;
  }
  process.stderr.write(`[FAIL] Found ${findings.length} violation(s):\n`);
  for (const f of findings) {
    process.stderr.write(`  - [${f.rule}] ${f.file}:${f.line} -> ${f.snippet}\n`);
  }
  return false;
}

function runDummyDataAudit() {
  const findings = [];
  if (fs.existsSync(path.join(ROOT, 'apps/web/lib/mock-data.ts'))) {
    findings.push({
      rule: 'mock-data-file-present',
      file: 'apps/web/lib/mock-data.ts',
      line: 1,
      snippet: 'Legacy mock-data.ts must be removed',
    });
  }
  const sourceFiles = [
    ...walkFiles(path.join(ROOT, 'apps'), ['.ts', '.tsx', '.js', '.mjs', '.dart']),
    ...walkFiles(path.join(ROOT, 'packages'), ['.ts', '.tsx', '.js']),
    ...walkFiles(path.join(ROOT, 'scripts'), ['.ts', '.js', '.mjs', '.sh']),
  ].filter((f) => !f.endsWith('launch-audits.mjs'));

  findings.push(
    ...scanPatterns(sourceFiles, [
      { name: 'mock-property-catalog', regex: /\b(MOCK_PESHAWAR_PROPERTIES|MOCK_PESHAWAR_LOCALITIES|DEMO_USERS|buildDevCatalogProperties|seedInitialFeedback)\b/ },
      { name: 'fake-token', regex: /(['"])(mock-jwt-token-|demo-jwt-token-|google-jwt-token-)/ },
      { name: 'fake-cnic-mask', regex: /17301-\*{7}-1/ },
      { name: 'fake-incident-id', regex: /INC-2026-11-01/ },
      { name: 'out-of-scope-locality', regex: /DHA Peshawar/ },
      { name: 'wrong-api-port', regex: /localhost:(3000|3001)\/api\/v1/ },
    ]),
  );
  return printFindings('DUMMY DATA & MOCK FALLBACKS', findings);
}

function runPlaceholderAudit() {
  const sourceFiles = [
    ...walkFiles(path.join(ROOT, 'apps'), ['.ts', '.tsx', '.js', '.mjs', '.dart']),
    ...walkFiles(path.join(ROOT, 'packages'), ['.ts', '.tsx', '.js']),
  ];
  const findings = scanPatterns(sourceFiles, [
    { name: 'lorem-ipsum', regex: /lorem\s+ipsum/i },
    { name: 'todo-or-fixme', regex: /\b(TODO|FIXME)\b/ },
    { name: 'console-log', regex: /\bconsole\.(log|debug)\(/, ignoreFile: /[/\\]scripts[/\\]/ },
    { name: 'unsplash-url', regex: /images\.unsplash\.com/ },
    { name: 'test-webhook-bypass', regex: /['"]test_signature['"]/ },
    { name: 'purple-class', regex: /\b(purple|violet)-\d{2,3}\b/ },
    { name: 'sandbox-alert', regex: /Sandbox simulation active/i },
  ]);
  return printFindings('PLACEHOLDERS, TODOs, CONSOLE.LOG & DESIGN DISCIPLINE', findings);
}

function runClaimsAudit() {
  const appFiles = walkFiles(path.join(ROOT, 'apps'), ['.ts', '.tsx', '.js', '.mjs', '.dart']);
  const findings = scanPatterns(appFiles, [
    { name: 'zero-brokerage-claim', regex: /(0%\s*Brokerage|Zero\s*Commission|0\s*PKR\s*broker)/i },
    { name: 'housing-authority-claim', regex: /Verified\s+Housing\s+Authority/i },
    { name: 'instant-moderation-bypass', regex: /Instant\s+moderation\s+bypass/i },
    { name: 'unverified-sla-claim', regex: /(Under\s+2\s+hours|<\s*2\s*hours|48-hour\s+resolution|< 2 Hrs)/i },
    { name: 'guaranteed-solar-claim', regex: /guaranteed\s+solar\s+backup/i },
  ]);
  return printFindings('UNSUPPORTED CLAIMS & POLICY COMPLIANCE', findings);
}

function runImagesAudit() {
  const findings = [];
  const publicDir = path.join(ROOT, 'apps/web/public');
  const required = [
    'favicon.ico',
    'favicon.svg',
    'og-image.jpg',
    'og-image.png',
    'apple-touch-icon.png',
    'logo.png',
    'placeholder-property.svg',
  ];
  for (const name of required) {
    const p = path.join(publicDir, name);
    if (!fs.existsSync(p) || fs.statSync(p).size === 0) {
      findings.push({
        rule: 'missing-public-asset',
        file: `apps/web/public/${name}`,
        line: 1,
        snippet: 'Missing or 0-byte asset',
      });
    }
  }
  const webFiles = walkFiles(path.join(ROOT, 'apps/web'), ['.ts', '.tsx']);
  findings.push(
    ...scanPatterns(webFiles, [
      { name: 'missing-placeholder-jpg', regex: /\/images\/placeholder-property\.jpg/ },
    ]),
  );
  return printFindings('ASSETS & IMAGES', findings);
}

function runSecurityAudit() {
  const findings = [];
  const mustRead = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

  const jazzcash = mustRead('apps/api/src/modules/payment/providers/jazzcash.provider.ts');
  const easypaisa = mustRead('apps/api/src/modules/payment/providers/easypaisa.provider.ts');
  const stripe = mustRead('apps/api/src/modules/payment/providers/stripe.provider.ts');
  for (const [name, content] of [
    ['jazzcash.provider.ts', jazzcash],
    ['easypaisa.provider.ts', easypaisa],
    ['stripe.provider.ts', stripe],
  ]) {
    if (/['"]test_signature['"]/.test(content) || !content.includes('timingSafeEqual')) {
      findings.push({
        rule: 'weak-webhook-verification',
        file: `apps/api/src/modules/payment/providers/${name}`,
        line: 1,
        snippet: 'Webhook must require timingSafeEqual and disallow test_signature',
      });
    }
  }

  const bookingCtrl = mustRead('apps/api/src/modules/booking/booking.controller.ts');
  if (!bookingCtrl.includes("@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)")) {
    findings.push({
      rule: 'unprotected-cron-endpoint',
      file: 'apps/api/src/modules/booking/booking.controller.ts',
      line: 1,
      snippet: 'Booking expiration endpoint must enforce ADMIN/SUPER_ADMIN roles',
    });
  }

  const scaleCtrl = mustRead('apps/api/src/modules/scale/scale.controller.ts');
  if (!scaleCtrl.includes('RolesGuard')) {
    findings.push({
      rule: 'unprotected-scale-controller',
      file: 'apps/api/src/modules/scale/scale.controller.ts',
      line: 1,
      snippet: 'Scale admin endpoints must enforce JwtAuthGuard and RolesGuard',
    });
  }

  const mainTs = mustRead('apps/api/src/main.ts');
  if (!mainTs.includes("NODE_ENV'] !== 'production'")) {
    findings.push({
      rule: 'swagger-prod-exposure',
      file: 'apps/api/src/main.ts',
      line: 1,
      snippet: 'Swagger must be disabled in production unless explicitly flagged',
    });
  }

  const tokenSvc = mustRead('apps/api/src/modules/auth/token.service.ts');
  if (!tokenSvc.includes('SECURITY VIOLATION: Production JWT_ACCESS_SECRET')) {
    findings.push({
      rule: 'dev-secret-guard-missing',
      file: 'apps/api/src/modules/auth/token.service.ts',
      line: 1,
      snippet: 'TokenService must fail fast if default secrets are used in production',
    });
  }

  return printFindings('SECURITY HARDENING INVARIANTS', findings);
}

function runSeoAudit() {
  const findings = [];
  if (!fs.existsSync(path.join(ROOT, 'apps/web/app/manifest.ts'))) {
    findings.push({
      rule: 'missing-manifest',
      file: 'apps/web/app/manifest.ts',
      line: 1,
      snippet: 'Next.js manifest.ts required',
    });
  }
  const robotsContent = fs.readFileSync(path.join(ROOT, 'apps/web/app/robots.ts'), 'utf8');
  for (const blocked of ['/admin/', '/messages/', '/landlord/', '/profile/', '/login/']) {
    if (!robotsContent.includes(blocked)) {
      findings.push({
        rule: 'robots-missing-disallow',
        file: 'apps/web/app/robots.ts',
        line: 1,
        snippet: `Expected Disallow entry for ${blocked}`,
      });
    }
  }
  const pageDirs = walkFiles(path.join(ROOT, 'apps/web/app'), ['page.tsx'], { skipTests: false }).map(
    (p) => path.dirname(p),
  );
  for (const dir of pageDirs) {
    const pageContent = fs.readFileSync(path.join(dir, 'page.tsx'), 'utf8');
    const layoutPath = path.join(dir, 'layout.tsx');
    const hasDirectMeta = /export\s+(const\s+metadata|async\s+function\s+generateMetadata)/.test(
      pageContent,
    );
    const hasLayoutMeta =
      fs.existsSync(layoutPath) &&
      /export\s+(const\s+metadata|async\s+function\s+generateMetadata)/.test(
        fs.readFileSync(layoutPath, 'utf8'),
      );
    // Check parent layout inheritance
    let parentDir = path.dirname(dir);
    let inherited = false;
    while (parentDir.startsWith(path.join(ROOT, 'apps/web/app'))) {
      const pLayout = path.join(parentDir, 'layout.tsx');
      if (
        pLayout !== path.join(ROOT, 'apps/web/app/layout.tsx') &&
        fs.existsSync(pLayout) &&
        /export\s+(const\s+metadata|async\s+function\s+generateMetadata)/.test(
          fs.readFileSync(pLayout, 'utf8'),
        )
      ) {
        inherited = true;
        break;
      }
      parentDir = path.dirname(parentDir);
    }
    if (!hasDirectMeta && !hasLayoutMeta && !inherited) {
      findings.push({
        rule: 'route-missing-metadata',
        file: path.relative(ROOT, dir).replace(/\\/g, '/'),
        line: 1,
        snippet: 'Route lacks page metadata or parent route layout metadata',
      });
    }
  }
  return printFindings('SEO & METADATA COVERAGE', findings);
}

function runDeploymentAudit() {
  const findings = [];
  const requiredFiles = [
    '.env.example',
    'docker-compose.prod.yml',
    '.github/workflows/deploy-production.yml',
    'scripts/backup/backup-and-encrypt.sh',
    'scripts/backup/verify-and-restore.sh',
  ];
  for (const rel of requiredFiles) {
    if (!fs.existsSync(path.join(ROOT, rel))) {
      findings.push({
        rule: 'missing-ops-file',
        file: rel,
        line: 1,
        snippet: 'Required deployment/backup file missing',
      });
    }
  }

  const wf = fs.readFileSync(path.join(ROOT, '.github/workflows/deploy-production.yml'), 'utf8');
  if (wf.includes('echo "Triggering rolling deployment') || wf.includes('rentalpeshawar.pk')) {
    findings.push({
      rule: 'placeholder-ci-workflow',
      file: '.github/workflows/deploy-production.yml',
      line: 1,
      snippet: 'CI/CD workflow still contains echo deployment stubs or stale domain',
    });
  }

  try {
    execSync('pnpm.cmd --filter @rental-peshawar/api exec prisma validate', {
      cwd: ROOT,
      stdio: 'pipe',
    });
  } catch (err) {
    findings.push({
      rule: 'prisma-schema-invalid',
      file: 'apps/api/prisma/schema.prisma',
      line: 1,
      snippet: err?.message || 'prisma validate failed',
    });
  }

  return printFindings('DEPLOYMENT & OPS READINESS', findings);
}

function runDbCheck() {
  process.stdout.write('\n=== CHECK: POSTGRESQL DATABASE ===\n');
  execSync('pnpm.cmd --filter @rental-peshawar/api exec prisma validate', {
    cwd: ROOT,
    stdio: 'inherit',
  });
  const psql = spawnSync('psql', ['--version'], { stdio: 'pipe' });
  if (psql.error || psql.status !== 0) {
    process.stderr.write('[BLOCKED] psql binary not installed on Windows host; live database migration/query checks could not run.\n');
    return false;
  }
  const url = process.env.DATABASE_URL;
  if (!url) {
    process.stderr.write('[BLOCKED] DATABASE_URL not set.\n');
    return false;
  }
  const probe = spawnSync('psql', [url, '-c', 'SELECT 1;'], { stdio: 'inherit' });
  return probe.status === 0;
}

function runMobileCheck() {
  process.stdout.write('\n=== CHECK: FLUTTER MOBILE ===\n');
  const fl = spawnSync('flutter', ['--version'], { stdio: 'pipe' });
  if (fl.error || fl.status !== 0) {
    process.stderr.write('[BLOCKED] Flutter SDK not installed on Windows host; flutter analyze / flutter test could not execute.\n');
    return false;
  }
  const analyze = spawnSync('flutter', ['analyze'], {
    cwd: path.join(ROOT, 'apps/mobile'),
    stdio: 'inherit',
  });
  if (analyze.status !== 0) return false;
  const testRes = spawnSync('flutter', ['test'], {
    cwd: path.join(ROOT, 'apps/mobile'),
    stdio: 'inherit',
  });
  return testRes.status === 0;
}

function runAdminAudit() {
  process.stdout.write('\n=== AUDIT: ADMIN CONSOLE ===\n');
  const pnpmBin = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';
  const tc = spawnSync(pnpmBin, ['--filter', '@rental-peshawar/admin', 'typecheck'], {
    cwd: ROOT,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (tc.status !== 0) return false;
  const lint = spawnSync(pnpmBin, ['--filter', '@rental-peshawar/admin', 'lint'], {
    cwd: ROOT,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  return lint.status === 0;
}

let ok = true;
switch (subcommand) {
  case 'dummy-data':
    ok = runDummyDataAudit();
    break;
  case 'placeholder':
    ok = runPlaceholderAudit();
    break;
  case 'claims':
    ok = runClaimsAudit();
    break;
  case 'images':
    ok = runImagesAudit();
    break;
  case 'security':
    ok = runSecurityAudit();
    break;
  case 'seo':
    ok = runSeoAudit();
    break;
  case 'deployment':
    ok = runDeploymentAudit();
    break;
  case 'db':
    ok = runDbCheck();
    break;
  case 'mobile':
    ok = runMobileCheck();
    break;
  case 'admin':
    ok = runAdminAudit();
    break;
  case 'launch-readiness':
  default:
    ok =
      runDummyDataAudit() &&
      runPlaceholderAudit() &&
      runClaimsAudit() &&
      runImagesAudit() &&
      runSecurityAudit() &&
      runSeoAudit() &&
      runDeploymentAudit();
    break;
}

process.exit(ok ? 0 : 1);
