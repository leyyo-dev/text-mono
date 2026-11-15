import { describe, test } from 'vitest';
import { strict as assert } from 'node:assert';
import { CaseTypeItems } from '@leyyo/text-case';
import en from '../src/assets/i18n/en.json' with { type: 'json' };

// Every exported literal value has an en text (the leyyo `txt` rule).
const texts = en as Record<string, Record<string, string> | undefined>;

describe('[3.1] en texts', () => {
  test('[3.1.1] every case type has a text', () => {
    assert.deepEqual(
      Object.keys(texts['leyyo.text.CaseType'] ?? {}).sort(),
      [...CaseTypeItems].sort(),
    );
  });

  test('[3.1.2] the file holds the case types and the text of the IsCase validator', () => {
    assert.deepEqual(Object.keys(texts), ['leyyo.text.CaseType', 'leyyo.text.error']);
    assert.equal(typeof texts['leyyo.text.error']?.['IsCase'], 'string');
  });
});
