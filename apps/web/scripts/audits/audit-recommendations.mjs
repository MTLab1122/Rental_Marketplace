import fs from 'node:fs';
import path from 'node:path';

const WEB_ROOT = path.resolve(process.cwd());
const filesToCheck = [
  path.join(WEB_ROOT, 'components/onboarding/RecommendationCard.tsx'),
  path.join(WEB_ROOT, 'components/RecommendationFeed.tsx'),
  path.join(WEB_ROOT, 'lib/api.ts'),
  path.join(WEB_ROOT, 'app/onboarding/complete/page.tsx'),
];

const issues = [];
for (const file of filesToCheck) {
  if (!fs.existsSync(file)) {
    issues.push(`Missing recommendation file: ${path.relative(WEB_ROOT, file)}`);
    continue;
  }
  const content = fs.readFileSync(file, 'utf8');
  if (/%\s*Match/i.test(content)) {
    issues.push(`${path.relative(WEB_ROOT, file)}: black-box '% Match' display detected`);
  }
  if (/score\s*:\s*Math\./i.test(content)) {
    issues.push(`${path.relative(WEB_ROOT, file)}: fabricated score generation detected`);
  }
}

const recCard = fs.readFileSync(filesToCheck[0], 'utf8');
if (!recCard.includes('getExplanationReasons') || !recCard.includes('if (reasons.length === 0)')) {
  issues.push('RecommendationCard must suppress recommendations lacking human-readable reasons');
}

if (issues.length > 0) {
  console.error('Recommendations audit failed:\n' + issues.join('\n'));
  process.exit(1);
}

console.log('Recommendations audit passed.');
