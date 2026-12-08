import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const WEB_ROOT = path.resolve(process.cwd());

describe('Accessibility & Inclusive UI Verification Tests', () => {
  it('enforces accessible roles, labels, and alerts across onboarding components', () => {
    const files = [
      'components/onboarding/ProgressIndicator.tsx',
      'components/onboarding/ConsentNotice.tsx',
      'components/onboarding/WelcomeChoice.tsx',
      'components/onboarding/RenterCategorySelector.tsx',
      'components/onboarding/GenderPreferenceSelector.tsx',
      'components/onboarding/StayPurposeSelector.tsx',
      'components/onboarding/StayDurationSelector.tsx',
      'components/onboarding/PreferenceForm.tsx',
      'components/onboarding/RecommendationCard.tsx',
    ];

    for (const rel of files) {
      const content = fs.readFileSync(path.join(WEB_ROOT, rel), 'utf8');
      assert.equal(
        /[\u{1F300}-\u{1FAFF}]/u.test(content),
        false,
        `Unexpected emoji found in ${rel}`,
      );
      if (content.includes('<img')) {
        assert.ok(content.includes('alt='), `<img> missing alt in ${rel}`);
      }
    }

    const progress = fs.readFileSync(path.join(WEB_ROOT, files[0]), 'utf8');
    assert.ok(progress.includes('role="progressbar"'));

    const prefForm = fs.readFileSync(path.join(WEB_ROOT, files[7]), 'utf8');
    assert.ok(prefForm.includes('role="alert"'));
    assert.ok(prefForm.includes('aria-current='));
  });
});
