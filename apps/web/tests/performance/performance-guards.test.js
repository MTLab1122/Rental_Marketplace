import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const WEB_ROOT = path.resolve(process.cwd());

describe('Frontend Performance & Image Loading Guards', () => {
  it('uses lazy loading and explicit 16/10 aspect ratio on discovery cards', () => {
    const recCard = fs.readFileSync(
      path.join(WEB_ROOT, 'components/onboarding/RecommendationCard.tsx'),
      'utf8',
    );
    const propCard = fs.readFileSync(path.join(WEB_ROOT, 'components/PropertyCard.tsx'), 'utf8');

    assert.ok(recCard.includes('loading="lazy"'));
    assert.ok(recCard.includes('aspect-[16/10]'));
    assert.ok(propCard.includes('loading="lazy"'));
    assert.ok(propCard.includes('aspect-[16/10]'));
  });

  it('caps recommendation requests to bounded page limits', () => {
    const home = fs.readFileSync(path.join(WEB_ROOT, 'app/page.tsx'), 'utf8');
    const complete = fs.readFileSync(
      path.join(WEB_ROOT, 'app/onboarding/complete/page.tsx'),
      'utf8',
    );

    assert.ok(home.includes('limit: 6'));
    assert.ok(complete.includes('limit: 12'));
  });
});
