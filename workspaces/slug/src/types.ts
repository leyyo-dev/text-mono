import type { Options } from '@sindresorhus/slugify';

/** Options of a slug, as `@sindresorhus/slugify` takes them. */
export type SlugOptions = Options;

/** Creates and checks URL slugs (`hello-world`). */
export interface Slug {
  /**
   * The slug of `text`: transliterated to ASCII, lower case, words joined with `-`. Turkish
   * letters are written the Turkish way (`ölçü` → `olcu`, not `oelcue`); currency symbols and a
   * few signs become words (`5 €` → `5-euro`). `options.customReplacements` adds to them and wins
   * over them (`[['ü', 'ue']]` for German). An empty text, or one without letters or digits,
   * gives `''`.
   */
  create(text: string, options?: SlugOptions): string;
  /**
   * Whether `value` is a slug of the default shape: lower-case letters and digits in words joined
   * with single dashes, no dash at either end. Slugs created with other options (another
   * separator, `lowercase: false`, ...) are not checked here.
   */
  is(value: unknown): value is string;
}
