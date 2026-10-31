// samet-define:literal
const ITEMS = [
  'ada-case', // Foo_Bar
  'camel-case', // fooBar
  'cobol-case', // FOO-BAR
  'const-case', // FOO_BAR
  'header-case', // Foo Bar
  'kebab-case', // foo-bar
  'pascal-case', // FooBar
  'regular-case', // foo bar
  'sentence-case', // Foo bar
  'snake-case', // foo_bar
  'train-case', // Foo-Bar
] as const;
/** A text case, e.g. `kebab-case` (`foo-bar`). */
export type CaseType = (typeof ITEMS)[number];
/** Every text case, in alphabetical order. */
export const CaseTypeItems: readonly [CaseType, ...CaseType[]] = ITEMS;
