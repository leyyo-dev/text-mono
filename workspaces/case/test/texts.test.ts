import { describe, expect, it } from 'vitest';
import { CaseTypeItems } from '@leyyo/text-case';
import en from '../src/assets/i18n/en.json' with { type: 'json' };

// Every exported literal value has an en text (the leyyo `txt` rule).
const texts = en as Record<string, Record<string, string> | undefined>;

describe('[3.1] en texts', () => {
  it('[3.1.1] every case type has a text', () => {
    expect(Object.keys(texts['leyyo.text.CaseType'] ?? {}).sort()).toEqual(
      [...CaseTypeItems].sort(),
    );
  });

  it('[3.1.2] the file holds the case types and the text of the IsCase validator', () => {
    expect(Object.keys(texts)).toEqual(['leyyo.text.CaseType', 'leyyo.text.error']);
    expect(texts['leyyo.text.error']?.['IsCase']).toBeTypeOf('string');
  });
});
