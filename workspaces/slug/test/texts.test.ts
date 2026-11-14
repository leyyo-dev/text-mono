import { describe, expect, it } from 'vitest';
import en from '../src/assets/i18n/en.json' with { type: 'json' };

// Every exported validator has an en text (the leyyo `txt` rule).
const texts = en as Record<string, Record<string, string> | undefined>;

describe('[3.1] en texts', () => {
  it('[3.1.1] the file holds the text of the IsSlug validator and nothing else', () => {
    expect(Object.keys(texts)).toEqual(['leyyo.text.error']);
    expect(Object.keys(texts['leyyo.text.error'] ?? {})).toEqual(['IsSlug']);
    expect(texts['leyyo.text.error']?.['IsSlug']).toBeTypeOf('string');
  });
});
