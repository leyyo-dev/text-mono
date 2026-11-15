import { describe, test } from 'vitest';
import { strict as assert } from 'node:assert';
import en from '../src/assets/i18n/en.json' with { type: 'json' };

// Every exported validator has an en text (the leyyo `txt` rule).
const texts = en as Record<string, Record<string, string> | undefined>;

describe('[3.1] en texts', () => {
  test('[3.1.1] the file holds the text of the IsSlug validator and nothing else', () => {
    assert.deepEqual(Object.keys(texts), ['leyyo.text.error']);
    assert.deepEqual(Object.keys(texts['leyyo.text.error'] ?? {}), ['IsSlug']);
    assert.equal(typeof texts['leyyo.text.error']?.['IsSlug'], 'string');
  });
});
