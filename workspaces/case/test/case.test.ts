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

/** `foo bar` in every case. */
const FOO_BAR: Readonly<Record<CaseType, string>> = {
  'ada-case': 'Foo_Bar',
  'camel-case': 'fooBar',
  'cobol-case': 'FOO-BAR',
  'const-case': 'FOO_BAR',
  'header-case': 'Foo Bar',
  'kebab-case': 'foo-bar',
  'pascal-case': 'FooBar',
  'regular-case': 'foo bar',
  'sentence-case': 'Foo bar',
  'snake-case': 'foo_bar',
  'train-case': 'Foo-Bar',
};

describe('[1.1] textCase.to', () => {
  test('[1.1.1] converts from every case to every case', () => {
    for (const from of CaseTypeItems) {
      for (const to of CaseTypeItems) {
        assert.equal(textCase.to(FOO_BAR[from], to), FOO_BAR[to], `${from} → ${to}`);
      }
    }
  });

  test('[1.1.2] splits at punctuation, spaces and numbers', () => {
    assert.equal(textCase.to('Hello world!', 'camel-case'), 'helloWorld');
    assert.equal(textCase.to('  user.id  ', 'snake-case'), 'user_id');
    assert.equal(textCase.to('version 1.2', 'kebab-case'), 'version-1-2');
    assert.equal(textCase.to('XMLHttpRequest', 'kebab-case'), 'xml-http-request');
    assert.equal(textCase.to('', 'pascal-case'), '');
  });

  test('[1.1.3] passes the options of the library', () => {
    assert.equal(textCase.to('IŞIK ışık', 'kebab-case', { locale: 'tr' }), 'ışık-ışık');
  });

  test('[1.1.4] refuses a type that is not a case', () => {
    assert.equal(
      testTool.codeOf(() => textCase.to('a', 'dot-case' as CaseType)),
      'leyyo.text.case.unknown-type',
    );
    assert.equal(
      testTool.codeOf(() => textCase.to('a', 'toString' as CaseType)),
      'leyyo.text.case.unknown-type',
    );
  });

  test('[1.1.5] the error of an unknown type names it in its message, with a hint and a fix', () => {
    const error = testTool.errorOf(() => textCase.to('a', 'dot-case' as CaseType));
    assert.ok(error instanceof DeveloperError);
    assert.ok(error.message.includes('"dot-case" is not a CaseType'));
    const params = error.params;
    assert.equal(params['caseType'], 'dot-case');
    assert.ok(String(params['hint']).includes('textCase'));
    assert.ok(String(params['fix']).includes('kebab-case'));
  });
});

describe('[1.2] textCase.is', () => {
  test('[1.2.1] accepts a text already in the case', () => {
    for (const type of CaseTypeItems) {
      assert.equal(textCase.is(FOO_BAR[type], type), true, type);
    }
  });

  test('[1.2.2] rejects texts in another case and other values', () => {
    assert.equal(textCase.is('foo-bar', 'snake-case'), false);
    assert.equal(textCase.is('foo--bar', 'kebab-case'), false);
    assert.equal(textCase.is('fooBar ', 'camel-case'), false);
    assert.equal(textCase.is('', 'camel-case'), false);
    assert.equal(textCase.is(5, 'camel-case'), false);
  });
});

describe('[1.3] textCase.detect', () => {
  test('[1.3.1] gives every case a text is in', () => {
    assert.deepEqual(textCase.detect('foo-bar'), ['kebab-case']);
    assert.deepEqual(textCase.detect('Foo'), [
      'ada-case',
      'header-case',
      'pascal-case',
      'sentence-case',
      'train-case',
    ]);
    assert.deepEqual(textCase.detect('foo bar!'), []);
    assert.deepEqual(textCase.detect(undefined), []);
  });
});

describe('[1.4] rules', () => {
  test('[1.4.1] ToCase converts texts and leaves other values', () => {
    assert.equal(run(ToCase('kebab-case'), 'Hello World'), 'hello-world');
    assert.equal(run(ToCase('const-case'), 'fooBar'), 'FOO_BAR');
    assert.equal(run(ToCase('camel-case'), 5), 5);
  });

  test('[1.4.2] IsCase fails texts in another case', () => {
    assert.equal(violation(IsCase('kebab-case'), 'foo-bar'), undefined);
    assert.equal(violation(IsCase('kebab-case'), 'fooBar'), 'Must be in kebab-case');
    assert.equal(violation(IsCase('kebab-case'), 5), 'Must be in kebab-case');
  });

  test('[1.4.3] a type that is not a case fails as the decorator is made', () => {
    assert.equal(
      testTool.codeOf(() => ToCase('dot-case' as CaseType)),
      'leyyo.text.case.unknown-type',
    );
    assert.equal(
      testTool.codeOf(() => IsCase('dot-case' as CaseType)),
      'leyyo.text.case.unknown-type',
    );
  });

  test('[1.4.4] ToCase runs before IsCase', () => {
    class Topic {
      @Field('text') @ToCase('kebab-case') @IsCase('kebab-case') name!: string;
    }
    assert.equal(parseInput<Topic>({ name: 'Order Created' }, Topic).name, 'order-created');
  });
});

describe('[1.5] library', () => {
  test('[1.5.1] re-exports change-case', () => {
    assert.equal(changeCase.dotCase('fooBar'), 'foo.bar');
  });
});
