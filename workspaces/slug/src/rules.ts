import { definePipe, defineValidator } from '@leyyo/core';
import { slug } from './slug.ts';
import type { SlugOptions } from './types.ts';

/** Turns a text into its slug (`Hello World!` → `hello-world`); any other value stays as it is. */
export const ToSlug = definePipe<SlugOptions | undefined>({
  fqn: 'leyyo.text.ToSlug',
  mode: 'beforeValidate',
  transform: (value, options) => (typeof value === 'string' ? slug.create(value, options) : value),
});

/** A slug of the default shape (`hello-world`); any other value fails. */
export const IsSlug = defineValidator({
  fqn: 'leyyo.text.IsSlug',
  message: 'Must be a slug',
  check: (value) => (slug.is(value) ? undefined : {}),
});
