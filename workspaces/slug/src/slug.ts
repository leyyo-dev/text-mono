import slugify from '@sindresorhus/slugify';
import type { Slug, SlugOptions } from './types.ts';

/** A slug of the default shape. */
const PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Words for the symbols the library would drop or shorten to a letter (`€` → `e`); spaces keep
 * them apart from their neighbors.
 */
const REPLACEMENTS: readonly [string, string][] = Object.entries({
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
      customReplacements: [...REPLACEMENTS, ...(options?.customReplacements ?? [])],
    });
  }

  is(value: unknown): value is string {
    return typeof value === 'string' && PATTERN.test(value);
  }
}

/** Creates and checks URL slugs. */
export const slug: Slug = new SlugImpl();
