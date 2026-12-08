import fs from 'node:fs';
import path from 'node:path';

const WEB_ROOT = path.resolve(process.cwd());
const APPROVED_COPY =
  'We use your preferences to show relevant rental options. You can update or delete your preferences at any time.';

const requiredFiles = [
  path.join(WEB_ROOT, 'lib/onboarding/config.ts'),
  path.join(WEB_ROOT, 'components/onboarding/ConsentNotice.tsx'),
  path.join(WEB_ROOT, 'components/onboarding/PreferenceForm.tsx'),
  path.join(WEB_ROOT, 'components/onboarding/PreferenceReview.tsx'),
  path.join(WEB_ROOT, 'app/onboarding/complete/page.tsx'),
];

const issues = [];
for (const file of requiredFiles) {
  if (!fs.existsSync(file)) {
    issues.push(`Missing consent file: ${path.relative(WEB_ROOT, file)}`);
  }
}

const configContent = fs.existsSync(requiredFiles[0])
  ? fs.readFileSync(requiredFiles[0], 'utf8')
  : '';
if (!configContent.includes(APPROVED_COPY)) {
  issues.push('lib/onboarding/config.ts missing exact approved ONBOARDING_CONSENT_COPY');
}

const completeContent = fs.existsSync(requiredFiles[4])
  ? fs.readFileSync(requiredFiles[4], 'utf8')
  : '';
if (!completeContent.includes('requiresOnboarding')) {
  issues.push('app/onboarding/complete/page.tsx must withhold recommendations without consent/onboarding');
}

if (issues.length > 0) {
  console.error('Consent audit failed:\n' + issues.join('\n'));
  process.exit(1);
}

console.log('Consent audit passed.');
