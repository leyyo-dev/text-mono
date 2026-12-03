import { describe, test } from 'vitest';
import { strict as assert } from 'node:assert';
import { Field, fieldsOf, parseInput, ValidationError } from '@leyyo/core';
import { IsSlug, slug, slugify, ToSlug } from '@leyyo/text-slug';

type FieldDecorator = (value: undefined, context: ClassFieldDecoratorContext) => void;

/** Runs one rule on one value through the input pipeline of leyyo/core. */
function run(rule: FieldDecorator, value: unknown): unknown {
  class Probe {
    @Field('unknown')
    @rule
    value: unknown;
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

describe('slug.create', () => {
  test('[text-t24] transliterates, lowers and joins words with dashes', () => {
    assert.equal(slug.create('Hello World!'), 'hello-world');
    assert.equal(slug.create('  --Hello__World--  '), 'hello-world');
    assert.equal(slug.create('fooBar'), 'foo-bar');
    assert.equal(slug.create('Çağrı İĞNE'), 'cagri-igne');
  });

  test('[text-t25] turns currency symbols and signs into words', () => {
    assert.equal(slug.create('100 $ / 20 € / 5 ₺'), '100-dollar-20-euro-5-lira');
    assert.equal(slug.create('3% + 1 @ home'), '3-percent-plus-1-at-home');
    assert.equal(slug.create('Dogs & Cats'), 'dogs-and-cats');
  });

  test('[text-t26] passes the options of the library, own replacements win', () => {
    assert.equal(slug.create('Hello World', { separator: '_' }), 'hello_world');
    assert.equal(slug.create('5 €', { customReplacements: [['€', ' eur ']] }), '5-eur');
  });

  test('[text-t27] gives an empty text when nothing is left', () => {
    assert.equal(slug.create(''), '');
    assert.equal(slug.create('!!!'), '');
  });

  test('[text-t28] writes Turkish letters the Turkish way', () => {
    assert.equal(
      slug.create('İstanbul Işık ılık Çağrı Şükrü ölçü ÜMİT'),
      'istanbul-isik-ilik-cagri-sukru-olcu-umit',
    );
    assert.equal(slug.create('ŞEHİR İÇİ ÇIKIŞ'), 'sehir-ici-cikis');
    assert.equal(slug.create('ÖzgürBey'), 'ozgur-bey');
  });

  test('[text-t29] own replacements win over the Turkish letters', () => {
    assert.equal(
      slug.create('Müller Größe', {
        customReplacements: [
          ['ü', 'ue'],
          ['ö', 'oe'],
        ],
      }),
      'mueller-groesse',
    );
  });
});

describe('slug.is', () => {
  test('[text-t30] accepts slugs of the default shape', () => {
    for (const value of ['a', 'hello-world', 'v2-release-10']) {
      assert.equal(slug.is(value), true, value);
    }
  });

  test('[text-t31] rejects other texts and other values', () => {
    for (const value of ['', 'Hello', 'a--b', '-a', 'a-', 'a_b', 'a b', 'çay', 1, undefined]) {
      assert.equal(slug.is(value), false, String(value));
    }
  });
});

describe('rules', () => {
  test('[text-t32] ToSlug turns texts into slugs and leaves other values', () => {
    assert.equal(run(ToSlug(), 'Hello World'), 'hello-world');
    assert.equal(run(ToSlug(), 'hello-world'), 'hello-world');
    assert.equal(run(ToSlug({ separator: '_' }), 'Hello World'), 'hello_world');
    assert.equal(run(ToSlug(), 5), 5);
  });

  test('[text-t33] IsSlug fails texts that are not slugs', () => {
    assert.equal(violation(IsSlug(), 'hello-world'), undefined);
    assert.equal(violation(IsSlug(), 'Hello World'), 'Must be a slug');
    assert.equal(violation(IsSlug(), 5), 'Must be a slug');
  });

  test('[text-t34] ToSlug runs before IsSlug', () => {
    class Page {
      @Field('leyyo.core.PlainText')
      @ToSlug()
      @IsSlug()
      path!: string;
    }
    assert.equal(parseInput<Page>({ path: 'About Us' }, Page).path, 'about-us');
  });
});

describe('library', () => {
  test('[text-t35] re-exports slugify', () => {
    assert.equal(slugify('Hello World'), 'hello-world');
  });
});

describe('json schema', () => {
  test('[text-t36] IsSlug gives its pattern', () => {
    class Page {
      @Field('leyyo.core.PlainText')
      @IsSlug()
      path!: string;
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
    assert.deepEqual(part, { pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$' });
    assert.equal(new RegExp(part.pattern).test('hello-world'), true);
  });
});
