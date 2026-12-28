import './leyyo/guard.ts';

export type { Slug, SlugOptions } from './types.ts';
export { slug } from './slug.ts';
export { IsSlug, ToSlug } from './rules.ts';
export { default as slugify, slugifyWithCounter } from '@sindresorhus/slugify';
