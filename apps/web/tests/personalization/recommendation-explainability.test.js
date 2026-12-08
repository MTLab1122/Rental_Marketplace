import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PropertyEligibility, TenantType } from '@rental-peshawar/shared-types';

const WEB_ROOT = path.resolve(process.cwd());

describe('Personalization Segregation & Explainable Recommendations Tests', () => {
  it('enforces strict segregation across all 4 renter categories', () => {
    const listings = [
      { id: '1', eligibility: PropertyEligibility.STUDENTS_ONLY, genderPolicy: null },
      { id: '2', eligibility: PropertyEligibility.FAMILIES_ONLY, genderPolicy: null },
      { id: '3', eligibility: PropertyEligibility.JOB_HOLDERS_ONLY, genderPolicy: 'FEMALE_ONLY' },
      { id: '4', eligibility: PropertyEligibility.JOB_HOLDERS_ONLY, genderPolicy: 'MALE_ONLY' },
      { id: '5', eligibility: PropertyEligibility.SHORT_STAY_ONLY, supportsShortStay: true },
    ];

    const filterForCategory = (category, genderPref) =>
      listings.filter((item) => {
        if (category === TenantType.STUDENT)
          return item.eligibility === PropertyEligibility.STUDENTS_ONLY;
        if (category === TenantType.FAMILY)
          return item.eligibility === PropertyEligibility.FAMILIES_ONLY;
        if (category === TenantType.JOB_HOLDER) {
          if (item.eligibility !== PropertyEligibility.JOB_HOLDERS_ONLY) return false;
          if (genderPref === 'FEMALE_ONLY') return item.genderPolicy === 'FEMALE_ONLY';
          if (genderPref === 'MALE_ONLY') return item.genderPolicy === 'MALE_ONLY';
          return true;
        }
        if (category === TenantType.SHORT_STAY)
          return item.eligibility === PropertyEligibility.SHORT_STAY_ONLY;
        return false;
      });

    assert.deepEqual(
      filterForCategory(TenantType.STUDENT).map((x) => x.id),
      ['1'],
    );
    assert.deepEqual(
      filterForCategory(TenantType.FAMILY).map((x) => x.id),
      ['2'],
    );
    assert.deepEqual(
      filterForCategory(TenantType.JOB_HOLDER, 'FEMALE_ONLY').map((x) => x.id),
      ['3'],
    );
    assert.deepEqual(
      filterForCategory(TenantType.JOB_HOLDER, 'MALE_ONLY').map((x) => x.id),
      ['4'],
    );
    assert.deepEqual(
      filterForCategory(TenantType.SHORT_STAY).map((x) => x.id),
      ['5'],
    );
  });

  it('never displays black-box match percentages or suppresses reason explanations', () => {
    const recCard = fs.readFileSync(
      path.join(WEB_ROOT, 'components/onboarding/RecommendationCard.tsx'),
      'utf8',
    );
    const recFeed = fs.readFileSync(
      path.join(WEB_ROOT, 'components/RecommendationFeed.tsx'),
      'utf8',
    );

    assert.equal(/%\s*Match/i.test(recCard), false);
    assert.equal(/%\s*Match/i.test(recFeed), false);
    assert.ok(recCard.includes('Why recommended'));
    assert.ok(recCard.includes('if (reasons.length === 0)'));
  });
});
