import { describe, test } from 'vitest';
import { strict as assert } from 'node:assert';
import { DeveloperError, Field, parseInput, ValidationError } from '@leyyo/core';
import { testTool } from '@leyyo/core/testing';
import {
  CaseTypeItems,
  changeCase,
  IsCase,
  textCase,
  ToCase,
  type CaseType,
} from '@leyyo/text-case';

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

/** `foo bar` in every case. */
const FOO_BAR: Readonly<Record<CaseType, string>> = {
  camel: 'fooBar',
  pascal: 'FooBar',
  snake: 'foo_bar',
  const: 'FOO_BAR',
  kebab: 'foo-bar',
  cobol: 'FOO-BAR',
  train: 'Foo-Bar',
  ada: 'Foo_Bar',
  title: 'Foo Bar',
  sentence: 'Foo bar',
  regular: 'foo bar',
  dot: 'foo.bar',
  colon: 'foo:bar',
  path: 'foo/bar',
};

describe('textCase.to', () => {
  test('[text-t6] converts from every case to every case', () => {
    for (const from of CaseTypeItems) {
      for (const to of CaseTypeItems) {
        assert.equal(textCase.to(FOO_BAR[from], to), FOO_BAR[to], `${from} → ${to}`);
      }
    }
  });

  test('[text-t7] splits at punctuation, spaces and numbers', () => {
    assert.equal(textCase.to('Hello world!', 'camel'), 'helloWorld');
    assert.equal(textCase.to('  user.id  ', 'snake'), 'user_id');
    assert.equal(textCase.to('version 1.2', 'kebab'), 'version-1-2');
    assert.equal(textCase.to('XMLHttpRequest', 'kebab'), 'xml-http-request');
    assert.equal(textCase.to('', 'pascal'), '');
  });

  test('[text-t8] passes the options of the library', () => {
    assert.equal(textCase.to('IŞIK ışık', 'kebab', { locale: 'tr' }), 'ışık-ışık');
  });

  test('[text-t38] without a locale the result does not follow the machine, and is in its own case', () => {
    assert.equal(textCase.to('İstanbul', 'kebab'), 'istanbul');
    assert.equal(textCase.is(textCase.to('İstanbul Şubesi', 'kebab'), 'kebab'), true);
    assert.equal(textCase.to('IŞIK', 'kebab'), 'işik');
    assert.equal(textCase.to('IŞIK', 'kebab', { locale: 'tr' }), 'ışık');
    assert.equal(textCase.to('userID', 'snake'), 'user_id');
  });

  test('[text-t9] refuses a type that is not a case', () => {
    assert.equal(
      testTool.codeOf(() => textCase.to('a', 'dotted' as CaseType)),
      'leyyo.text.case.unknown-type',
    );
    assert.equal(
      testTool.codeOf(() => textCase.to('a', 'toString' as CaseType)),
      'leyyo.text.case.unknown-type',
    );
  });

  test('[text-t10] the error of an unknown type names it in its message, with a hint and a fix', () => {
    const error = testTool.errorOf(() => textCase.to('a', 'dotted' as CaseType));
    assert.ok(error instanceof DeveloperError);
    assert.ok(error.message.includes('"dotted" is not a CaseType'));
    const params = error.params;
    assert.equal(params['caseType'], 'dotted');
    assert.ok(String(params['hint']).includes('textCase'));
    assert.ok(String(params['fix']).includes('kebab'));
  });
});

describe('textCase.is', () => {
  test('[text-t11] accepts a text already in the case', () => {
    for (const type of CaseTypeItems) {
      assert.equal(textCase.is(FOO_BAR[type], type), true, type);
    }
  });

  test('[text-t12] rejects texts in another case and other values', () => {
    assert.equal(textCase.is('foo-bar', 'snake'), false);
    assert.equal(textCase.is('foo--bar', 'kebab'), false);
    assert.equal(textCase.is('fooBar ', 'camel'), false);
    assert.equal(textCase.is('', 'camel'), false);
    assert.equal(textCase.is(5, 'camel'), false);
  });
});

describe('textCase.detect', () => {
  test('[text-t13] gives every case a text is in', () => {
    assert.deepEqual(textCase.detect('foo-bar'), ['kebab']);
    assert.deepEqual(textCase.detect('Foo'), ['pascal', 'train', 'ada', 'title', 'sentence']);
    assert.deepEqual(textCase.detect('foo bar!'), []);
    assert.deepEqual(textCase.detect(undefined), []);
  });
});

describe('rules', () => {
  test('[text-t14] ToCase converts texts and leaves other values', () => {
    assert.equal(run(ToCase('kebab'), 'Hello World'), 'hello-world');
    assert.equal(run(ToCase('const'), 'fooBar'), 'FOO_BAR');
    assert.equal(run(ToCase('camel'), 5), 5);
  });

  test('[text-t15] IsCase fails texts in another case', () => {
    assert.equal(violation(IsCase('kebab'), 'foo-bar'), undefined);
    assert.equal(violation(IsCase('kebab'), 'fooBar'), 'Must be in kebab case');
    assert.equal(violation(IsCase('kebab'), 5), 'Must be in kebab case');
  });

  test('[text-t16] a type that is not a case fails as the decorator is made', () => {
    assert.equal(
      testTool.codeOf(() => ToCase('dotted' as CaseType)),
      'leyyo.text.case.unknown-type',
    );
    assert.equal(
      testTool.codeOf(() => IsCase('dotted' as CaseType)),
      'leyyo.text.case.unknown-type',
    );
  });

  test('[text-t17] ToCase runs before IsCase', () => {
    class Topic {
      @Field('leyyo.core.PlainText')
      @ToCase('kebab')
      @IsCase('kebab')
      name!: string;
    }
    assert.equal(parseInput<Topic>({ name: 'Order Created' }, Topic).name, 'order-created');
  });
});

describe('library', () => {
  test('[text-t18] re-exports change-case', () => {
    assert.equal(changeCase.dotCase('fooBar'), 'foo.bar');
  });
});

describe('names and aliases', () => {
  test('[text-t19] an alias works wherever a name does', () => {
    assert.equal(textCase.to('Foo Bar', 'dash'), 'foo-bar');
    assert.equal(textCase.to('foo bar', 'screaming'), 'FOO_BAR');
    assert.equal(textCase.to('content type', 'header'), 'Content-Type');
    assert.equal(textCase.to('foo bar', 'label'), 'Foo Bar');
    assert.equal(textCase.to('foo bar', 'slash'), 'foo/bar');
    assert.equal(textCase.is('foo_bar', 'underscore'), true);
  });

  test('[text-t20] detect and the message of IsCase give the name, never the alias', () => {
    assert.deepEqual(textCase.detect('foo.bar'), ['dot']);
    assert.equal(violation(IsCase('dash'), 'fooBar'), 'Must be in kebab case');
  });

  test('[text-t21] the new cases dot, colon and path', () => {
    assert.equal(textCase.to('userId', 'dot'), 'user.id');
    assert.equal(textCase.to('userId', 'colon'), 'user:id');
    assert.equal(textCase.to('userId', 'path'), 'user/id');
  });
});
