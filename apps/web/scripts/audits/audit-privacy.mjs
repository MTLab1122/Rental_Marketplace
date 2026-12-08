import fs from 'node:fs';
import path from 'node:path';

const WEB_ROOT = path.resolve(process.cwd());
const TARGET_DIRS = ['app', 'components', 'lib'];
const FORBIDDEN_PATTERNS = [
  /localStorage\.setItem\([^)]*onboarding_preferences/i,
  /localStorage\.setItem\([^)]*customReasonExplanation/i,
  /localStorage\.setItem\([^)]*shortStayReason/i,
  /sessionStorage\.setItem\([^)]*onboarding/i,
];
const SENSITIVE_FIELD_NAMES = [
  'ethnicity',
  'caste',
  'politicalaffiliation',
  'healthrecords',
  'disabilitydiagnosis',
];

function walk(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walk(full));
    else if (/\.(ts|tsx)$/.test(entry.name)) results.push(full);
  }
  return results;
}

const files = TARGET_DIRS.flatMap((d) => walk(path.join(WEB_ROOT, d)));
const issues = [];

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  for (const pattern of FORBIDDEN_PATTERNS) {
    if (pattern.test(content)) {
      issues.push(`${path.relative(WEB_ROOT, file)}: forbidden client preference storage (${pattern})`);
    }
  }
  if (file.includes(`${path.sep}onboarding${path.sep}`)) {
    const lower = content.toLowerCase();
    for (const sens of SENSITIVE_FIELD_NAMES) {
      const inputMatch = new RegExp(`name=["']${sens}["']|id=["']${sens}["']`, 'i');
      if (inputMatch.test(lower)) {
        issues.push(`${path.relative(WEB_ROOT, file)}: sensitive field ${sens} collected`);
      }
    }
  }
}

if (issues.length > 0) {
  console.error('Privacy audit failed:\n' + issues.join('\n'));
  process.exit(1);
}

console.log(`Privacy audit passed across ${files.length} web files.`);
