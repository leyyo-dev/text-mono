import { describe, expect, it } from 'vitest';
import { Field, fieldsOf, parseInput, ValidationError } from '@leyyo/core';
import { IsSlug, slug, slugify, ToSlug } from '@leyyo/text-slug';

type FieldDecorator = (value: undefined, context: ClassFieldDecoratorContext) => void;

/** Runs one rule on one value through the input pipeline of leyyo/core. */
function run(rule: FieldDecorator, value: unknown): unknown {
  class Probe {
    @Field('unknown') @rule value: unknown;
  }
  return parseInput<Probe>({ value }, Probe).value;
}

/** The message of the violation of a validator, `undefined` when the value passes. */
function violation(rule: FieldDecorator, value: unknown): string | undefined {
  try {
    run(rule, value);
    return undefined;
  } catch (e) {
    if (e instanceof ValidationError) {
      return e.items[0]?.message;
    }
    throw e;
  }
}

describe('[1.1] slug.create', () => {
  it('[1.1.1] transliterates, lowers and joins words with dashes', () => {
    expect(slug.create('Hello World!')).toBe('hello-world');
    expect(slug.create('  --Hello__World--  ')).toBe('hello-world');
    expect(slug.create('fooBar')).toBe('foo-bar');
    expect(slug.create('Çağrı İĞNE')).toBe('cagri-igne');
  });

  it('[1.1.2] turns currency symbols and signs into words', () => {
    expect(slug.create('100 $ / 20 € / 5 ₺')).toBe('100-dollar-20-euro-5-lira');
    expect(slug.create('3% + 1 @ home')).toBe('3-percent-plus-1-at-home');
    expect(slug.create('Dogs & Cats')).toBe('dogs-and-cats');
  });

  it('[1.1.3] passes the options of the library, own replacements win', () => {
    expect(slug.create('Hello World', { separator: '_' })).toBe('hello_world');
    expect(slug.create('5 €', { customReplacements: [['€', ' eur ']] })).toBe('5-eur');
  });

  it('[1.1.4] gives an empty text when nothing is left', () => {
    expect(slug.create('')).toBe('');
    expect(slug.create('!!!')).toBe('');
  });

  it('[1.1.5] writes Turkish letters the Turkish way', () => {
    expect(slug.create('İstanbul Işık ılık Çağrı Şükrü ölçü ÜMİT')).toBe(
      'istanbul-isik-ilik-cagri-sukru-olcu-umit',
    );
    expect(slug.create('ŞEHİR İÇİ ÇIKIŞ')).toBe('sehir-ici-cikis');
    expect(slug.create('ÖzgürBey')).toBe('ozgur-bey');
  });

  it('[1.1.6] own replacements win over the Turkish letters', () => {
    expect(
      slug.create('Müller Größe', {
        customReplacements: [
          ['ü', 'ue'],
          ['ö', 'oe'],
        ],
      }),
    ).toBe('mueller-groesse');
  });
});

describe('[1.2] slug.is', () => {
  it('[1.2.1] accepts slugs of the default shape', () => {
    for (const value of ['a', 'hello-world', 'v2-release-10']) {
      expect(slug.is(value), value).toBe(true);
    }
  });

  it('[1.2.2] rejects other texts and other values', () => {
    for (const value of ['', 'Hello', 'a--b', '-a', 'a-', 'a_b', 'a b', 'çay', 1, undefined]) {
      expect(slug.is(value), String(value)).toBe(false);
    }
  });
});

describe('[1.3] rules', () => {
  it('[1.3.1] ToSlug turns texts into slugs and leaves other values', () => {
    expect(run(ToSlug(), 'Hello World')).toBe('hello-world');
    expect(run(ToSlug(), 'hello-world')).toBe('hello-world');
    expect(run(ToSlug({ separator: '_' }), 'Hello World')).toBe('hello_world');
    expect(run(ToSlug(), 5)).toBe(5);
  });

  it('[1.3.2] IsSlug fails texts that are not slugs', () => {
    expect(violation(IsSlug(), 'hello-world')).toBeUndefined();
    expect(violation(IsSlug(), 'Hello World')).toBe('Must be a slug');
    expect(violation(IsSlug(), 5)).toBe('Must be a slug');
  });

  it('[1.3.3] ToSlug runs before IsSlug', () => {
    class Page {
      @Field('text') @ToSlug() @IsSlug() path!: string;
    }
    expect(parseInput<Page>({ path: 'About Us' }, Page).path).toBe('about-us');
  });
});

describe('[1.4] library', () => {
  it('[1.4.1] re-exports slugify', () => {
    expect(slugify('Hello World')).toBe('hello-world');
  });
});

describe('[1.5] json schema', () => {
  it('[1.5.1] IsSlug gives its pattern', () => {
    class Page {
      @Field('text') @IsSlug() path!: string;
    }
    const [field] = fieldsOf(Page);
    const validator = field?.validators[0];
    if (field === undefined || validator === undefined) {
      throw new TypeError('no validator');
    }
    const part = validator.spec.properties?.['json-schema']?.(validator.options, {
      direction: 'input',
      owner: Page,
      field: 'path',
      scope: 'self',
      node: field.node,
    });
    expect(part).toEqual({ pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$' });
    expect(new RegExp(String(part?.['pattern'])).test('hello-world')).toBe(true);
  });
});
