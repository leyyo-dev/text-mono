import slugify from '@sindresorhus/slugify';
import type { Slug, SlugOptions } from './types.ts';

/** A slug of the default shape; also the `pattern` of `@IsSlug` in JSON Schema. */
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Turkish letters the library would write the German way (`ü` → `ue`); `ç`, `ğ`, `ı`, `ş` and
 * `İ` are already right without them.
 */
const LETTERS: readonly [string, string][] = [
  ['ü', 'u'],
  ['Ü', 'U'],
  ['ö', 'o'],
  ['Ö', 'O'],
];

/**
 * Words for the symbols the library would drop or shorten to a letter (`€` → `e`); spaces keep
 * them apart from their neighbors.
 */
const SYMBOLS: readonly [string, string][] = Object.entries({
  $: 'dollar',
  '€': 'euro',
  '₺': 'lira',
  '£': 'pound',
  '¥': 'yen',
  '₹': 'rupee',
  '₽': 'ruble',
  '₩': 'won',
  '₪': 'shekel',
  '₾': 'lari',
  '₦': 'naira',
  '₱': 'peso',
  '฿': 'baht',
  '₫': 'dong',
  '₿': 'bitcoin',
  '%': 'percent',
  '+': 'plus',
  '@': 'at',
}).map(([symbol, word]) => [symbol, ` ${word} `]);

class SlugImpl implements Slug {
  create(text: string, options?: SlugOptions): string {
    return slugify(text, {
      ...options,
      customReplacements: [...LETTERS, ...SYMBOLS, ...(options?.customReplacements ?? [])],
    });
  }

  is(value: unknown): value is string {
    return typeof value === 'string' && SLUG_PATTERN.test(value);
  }
}

/** Creates and checks URL slugs. */
export const slug: Slug = new SlugImpl();
