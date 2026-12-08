import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const WEB_ROOT = path.resolve(process.cwd());

describe('Onboarding Flow & Route Integrity Tests', () => {
  it('provides all required onboarding routes on disk', () => {
    const routes = [
      'app/onboarding/page.tsx',
      'app/onboarding/welcome/page.tsx',
      'app/onboarding/renter/page.tsx',
      'app/onboarding/student/page.tsx',
      'app/onboarding/family/page.tsx',
      'app/onboarding/professional/page.tsx',
      'app/onboarding/short-stay/page.tsx',
      'app/onboarding/short-stay/reason/page.tsx',
      'app/onboarding/short-stay/duration/page.tsx',
      'app/onboarding/preferences/page.tsx',
      'app/onboarding/review/page.tsx',
      'app/onboarding/complete/page.tsx',
    ];
    for (const rel of routes) {
      assert.equal(fs.existsSync(path.join(WEB_ROOT, rel)), true, `Missing route ${rel}`);
    }
  });

  it('hides property listings before primary intent selection on welcome screen and homepage', () => {
    const home = fs.readFileSync(path.join(WEB_ROOT, 'app/page.tsx'), 'utf8');
    const welcome = fs.readFileSync(
      path.join(WEB_ROOT, 'components/onboarding/WelcomeChoice.tsx'),
      'utf8',
    );
    const config = fs.readFileSync(path.join(WEB_ROOT, 'lib/onboarding/config.ts'), 'utf8');

    assert.ok(home.includes('hasCompletedIntentSelection(draft)'));
    assert.ok(welcome.includes('ONBOARDING_HERO_COPY.headline'));
    assert.ok(welcome.includes('ONBOARDING_HERO_COPY.primaryCta'));
    assert.ok(welcome.includes('ONBOARDING_HERO_COPY.secondaryCta'));
    assert.ok(config.includes('I am looking for a place to stay'));
    assert.ok(config.includes('I am a landlord'));
    assert.ok(config.includes('Find the right place for your stay in Peshawar'));
  });

  it('supports job holder accommodation selection without inferring gender and includes Prefer not to say', () => {
    const config = fs.readFileSync(path.join(WEB_ROOT, 'lib/onboarding/config.ts'), 'utf8');
    const genderSelector = fs.readFileSync(
      path.join(WEB_ROOT, 'components/onboarding/GenderPreferenceSelector.tsx'),
      'utf8',
    );

    assert.ok(genderSelector.includes('Which accommodation type do you need?'));
    assert.ok(config.includes('Male-only accommodation'));
    assert.ok(config.includes('Female-only accommodation'));
    assert.ok(config.includes('Mixed or shared accommodation'));
    assert.ok(config.includes('Prefer not to say'));
  });

  it('allows progressive disclosure and skipping optional questions', () => {
    const prefForm = fs.readFileSync(
      path.join(WEB_ROOT, 'components/onboarding/PreferenceForm.tsx'),
      'utf8',
    );
    assert.ok(prefForm.includes('Skip optional steps'));
    assert.ok(prefForm.includes('Previous section'));
    assert.ok(prefForm.includes('Part {item.id}'));
  });
});
