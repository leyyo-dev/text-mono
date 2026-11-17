import { describe, test } from 'vitest';
import { strict as assert } from 'node:assert';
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
  test('[1.1.1] transliterates, lowers and joins words with dashes', () => {
    assert.equal(slug.create('Hello World!'), 'hello-world');
    assert.equal(slug.create('  --Hello__World--  '), 'hello-world');
    assert.equal(slug.create('fooBar'), 'foo-bar');
    assert.equal(slug.create('Çağrı İĞNE'), 'cagri-igne');
  });

  test('[1.1.2] turns currency symbols and signs into words', () => {
    assert.equal(slug.create('100 $ / 20 € / 5 ₺'), '100-dollar-20-euro-5-lira');
    assert.equal(slug.create('3% + 1 @ home'), '3-percent-plus-1-at-home');
    assert.equal(slug.create('Dogs & Cats'), 'dogs-and-cats');
  });

  test('[1.1.3] passes the options of the library, own replacements win', () => {
    assert.equal(slug.create('Hello World', { separator: '_' }), 'hello_world');
    assert.equal(slug.create('5 €', { customReplacements: [['€', ' eur ']] }), '5-eur');
  });

  test('[1.1.4] gives an empty text when nothing is left', () => {
    assert.equal(slug.create(''), '');
    assert.equal(slug.create('!!!'), '');
  });

  test('[1.1.5] writes Turkish letters the Turkish way', () => {
    assert.equal(
      slug.create('İstanbul Işık ılık Çağrı Şükrü ölçü ÜMİT'),
      'istanbul-isik-ilik-cagri-sukru-olcu-umit',
    );
    assert.equal(slug.create('ŞEHİR İÇİ ÇIKIŞ'), 'sehir-ici-cikis');
    assert.equal(slug.create('ÖzgürBey'), 'ozgur-bey');
  });

  test('[1.1.6] own replacements win over the Turkish letters', () => {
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

describe('[1.2] slug.is', () => {
  test('[1.2.1] accepts slugs of the default shape', () => {
    for (const value of ['a', 'hello-world', 'v2-release-10']) {
      assert.equal(slug.is(value), true, value);
    }
  });

  test('[1.2.2] rejects other texts and other values', () => {
    for (const value of ['', 'Hello', 'a--b', '-a', 'a-', 'a_b', 'a b', 'çay', 1, undefined]) {
      assert.equal(slug.is(value), false, String(value));
    }
  });
});

describe('[1.3] rules', () => {
  test('[1.3.1] ToSlug turns texts into slugs and leaves other values', () => {
    assert.equal(run(ToSlug(), 'Hello World'), 'hello-world');
    assert.equal(run(ToSlug(), 'hello-world'), 'hello-world');
    assert.equal(run(ToSlug({ separator: '_' }), 'Hello World'), 'hello_world');
    assert.equal(run(ToSlug(), 5), 5);
  });

  test('[1.3.2] IsSlug fails texts that are not slugs', () => {
    assert.equal(violation(IsSlug(), 'hello-world'), undefined);
    assert.equal(violation(IsSlug(), 'Hello World'), 'Must be a slug');
    assert.equal(violation(IsSlug(), 5), 'Must be a slug');
  });

  test('[1.3.3] ToSlug runs before IsSlug', () => {
    class Page {
      @Field('leyyo.core.PlainText') @ToSlug() @IsSlug() path!: string;
    }
    assert.equal(parseInput<Page>({ path: 'About Us' }, Page).path, 'about-us');
  });
});

describe('[1.4] library', () => {
  test('[1.4.1] re-exports slugify', () => {
    assert.equal(slugify('Hello World'), 'hello-world');
  });
});

describe('[1.5] json schema', () => {
  test('[1.5.1] IsSlug gives its pattern', () => {
    class Page {
      @Field('leyyo.core.PlainText') @IsSlug() path!: string;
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
