import fs from 'node:fs';
import path from 'node:path';

const WEB_ROOT = path.resolve(process.cwd());
const filesToScan = [
  'app/page.tsx',
  'app/onboarding/welcome/page.tsx',
  'app/onboarding/renter/page.tsx',
  'app/onboarding/professional/page.tsx',
  'app/onboarding/short-stay/reason/page.tsx',
  'app/onboarding/short-stay/duration/page.tsx',
  'app/onboarding/preferences/page.tsx',
  'app/onboarding/review/page.tsx',
  'app/onboarding/complete/page.tsx',
  'components/onboarding/WelcomeChoice.tsx',
  'components/onboarding/RenterCategorySelector.tsx',
  'components/onboarding/GenderPreferenceSelector.tsx',
  'components/onboarding/StayPurposeSelector.tsx',
  'components/onboarding/StayDurationSelector.tsx',
  'components/onboarding/PreferenceForm.tsx',
  'components/onboarding/PreferenceReview.tsx',
  'components/onboarding/RecommendationCard.tsx',
];

const issues = [];
for (const rel of filesToScan) {
  const full = path.join(WEB_ROOT, rel);
  if (!fs.existsSync(full)) {
    issues.push(`Missing required personalization route/component: ${rel}`);
    continue;
  }
  const content = fs.readFileSync(full, 'utf8');
  if (content.includes('rounded-full')) {
    issues.push(`${rel}: forbidden rounded-full pill class detected`);
  }
  if (/from-purple-|bg-purple-|text-purple-|via-indigo-/i.test(content)) {
    issues.push(`${rel}: forbidden purple gradient/theme detected`);
  }
}

const homePage = fs.readFileSync(path.join(WEB_ROOT, 'app/page.tsx'), 'utf8');
if (!homePage.includes('hasCompletedIntentSelection')) {
  issues.push('app/page.tsx must gate property listings until primary intent selection');
}

if (issues.length > 0) {
  console.error('Personalization audit failed:\n' + issues.join('\n'));
  process.exit(1);
}

console.log(`Personalization audit passed across ${filesToScan.length} files.`);
