import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const WEB_ROOT = path.resolve(process.cwd());

describe('Privacy, Consent & Data Minimization Tests', () => {
  it('stores onboarding preferences via HTTP-only server APIs rather than browser storage', () => {
    const onboardingFiles = [
      'lib/onboarding/privacy.ts',
      'lib/onboarding/personalization-context.tsx',
      'components/onboarding/PreferenceForm.tsx',
      'components/onboarding/PreferenceReview.tsx',
    ];

    for (const rel of onboardingFiles) {
      const content = fs.readFileSync(path.join(WEB_ROOT, rel), 'utf8');
      assert.equal(content.includes('localStorage'), false, `${rel} must not use localStorage`);
      assert.equal(content.includes('sessionStorage'), false, `${rel} must not use sessionStorage`);
    }

    const privacy = fs.readFileSync(path.join(WEB_ROOT, 'lib/onboarding/privacy.ts'), 'utf8');
    assert.ok(privacy.includes("credentials: 'include'"));
  });

  it('provides export, deletion, and consent withdrawal actions in PreferenceReview', () => {
    const review = fs.readFileSync(
      path.join(WEB_ROOT, 'components/onboarding/PreferenceReview.tsx'),
      'utf8',
    );
    assert.ok(review.includes('Export preference data (JSON)'));
    assert.ok(review.includes('Delete preferences'));
    assert.ok(review.includes('Withdraw consent and clear data'));
  });

  it('wires data deletion page to backend privacy deletion endpoint', () => {
    const deletion = fs.readFileSync(path.join(WEB_ROOT, 'app/data-deletion/page.tsx'), 'utf8');
    assert.ok(deletion.includes('submitPrivacyDeletionRequest'));
    assert.equal(deletion.includes('setTimeout'), false);
  });
});
