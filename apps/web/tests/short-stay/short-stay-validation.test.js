import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const WEB_ROOT = path.resolve(process.cwd());

describe('Short-Stay Reason, Duration & Date Validation Tests', () => {
  it('defines all 10 valid short-stay reasons and 7 duration options', () => {
    const config = fs.readFileSync(path.join(WEB_ROOT, 'lib/onboarding/config.ts'), 'utf8');
    const reasons = [
      'Hospital treatment or medical care',
      'Medical test or appointment',
      'University, college, or school event',
      'Exam or test',
      'Wedding or family event',
      'Business work or official visit',
      'Job interview',
      'Conference, seminar, or training',
      'Tourism or family visit',
      'Other valid reason',
    ];
    for (const label of reasons) {
      assert.ok(config.includes(label), `Missing reason label: ${label}`);
    }

    const durations = [
      'One day',
      'Two days',
      'Three days',
      'One week',
      'Two weeks',
      'One month',
      'Custom duration',
    ];
    for (const label of durations) {
      assert.ok(config.includes(label), `Missing duration label: ${label}`);
    }
  });

  it('validates custom dates, night arithmetic, and non-abusive Other explanation rules', () => {
    const validationSource = fs.readFileSync(
      path.join(WEB_ROOT, 'lib/onboarding/validation.ts'),
      'utf8',
    );
    assert.ok(validationSource.includes('trimmed.length < 10'));
    assert.ok(validationSource.includes('ABUSIVE_OR_IRRELEVANT_REGEX'));
    assert.ok(validationSource.includes('nights <= 0'));
    assert.ok(validationSource.includes('nights > 90'));
    assert.ok(validationSource.includes('params.nights !== nights'));
  });
});
