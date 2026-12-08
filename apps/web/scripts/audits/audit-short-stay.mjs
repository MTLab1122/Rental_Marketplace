import fs from 'node:fs';
import path from 'node:path';

const WEB_ROOT = path.resolve(process.cwd());
const configPath = path.join(WEB_ROOT, 'lib/onboarding/config.ts');
const validationPath = path.join(WEB_ROOT, 'lib/onboarding/validation.ts');

const config = fs.readFileSync(configPath, 'utf8');
const validation = fs.readFileSync(validationPath, 'utf8');

const expectedReasons = [
  'HOSPITAL_MEDICAL_CARE',
  'MEDICAL_APPOINTMENT',
  'ACADEMIC_EVENT',
  'EXAM_OR_TEST',
  'WEDDING_FAMILY_EVENT',
  'BUSINESS_OFFICIAL_VISIT',
  'JOB_INTERVIEW',
  'CONFERENCE_TRAINING',
  'TOURISM_FAMILY_VISIT',
  'OTHER_VALID_REASON',
];

const expectedDurations = [
  'ONE_DAY',
  'TWO_DAYS',
  'THREE_DAYS',
  'ONE_WEEK',
  'TWO_WEEKS',
  'ONE_MONTH',
  'CUSTOM',
];

const issues = [];
for (const r of expectedReasons) {
  if (!config.includes(r)) issues.push(`Missing short-stay reason ${r} in config.ts`);
}
for (const d of expectedDurations) {
  if (!config.includes(d)) issues.push(`Missing stay duration ${d} in config.ts`);
}
if (!validation.includes('ABUSIVE_OR_IRRELEVANT_REGEX')) {
  issues.push('Missing OTHER_VALID_REASON content validator in validation.ts');
}
if (!validation.includes('nights <= 0') || !validation.includes('nights > 90')) {
  issues.push('Missing stay duration boundary validation (1..90 nights) in validation.ts');
}

if (issues.length > 0) {
  console.error('Short-stay audit failed:\n' + issues.join('\n'));
  process.exit(1);
}

console.log('Short-stay audit passed (10 reasons, 7 durations, validation rules verified).');
