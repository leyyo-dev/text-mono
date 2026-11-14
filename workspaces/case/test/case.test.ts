import { describe, expect, it } from 'vitest';
import { DeveloperError, Field, parseInput, ValidationError } from '@leyyo/core';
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

/** The key of the developer error `fn` throws. */
function developerKey(fn: () => unknown): string | undefined {
  try {
    fn();
    return undefined;
  } catch (e) {
    return e instanceof DeveloperError ? e.code : undefined;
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
  it('[1.1.1] converts from every case to every case', () => {
    for (const from of CaseTypeItems) {
      for (const to of CaseTypeItems) {
        expect(textCase.to(FOO_BAR[from], to), `${from} → ${to}`).toBe(FOO_BAR[to]);
      }
    }
  });

  it('[1.1.2] splits at punctuation, spaces and numbers', () => {
    expect(textCase.to('Hello world!', 'camel-case')).toBe('helloWorld');
    expect(textCase.to('  user.id  ', 'snake-case')).toBe('user_id');
    expect(textCase.to('version 1.2', 'kebab-case')).toBe('version-1-2');
    expect(textCase.to('XMLHttpRequest', 'kebab-case')).toBe('xml-http-request');
    expect(textCase.to('', 'pascal-case')).toBe('');
  });

  it('[1.1.3] passes the options of the library', () => {
    expect(textCase.to('IŞIK ışık', 'kebab-case', { locale: 'tr' })).toBe('ışık-ışık');
  });

  it('[1.1.4] refuses a type that is not a case', () => {
    expect(developerKey(() => textCase.to('a', 'dot-case' as CaseType))).toBe(
      'leyyo.text.case.unknown-type',
    );
    expect(developerKey(() => textCase.to('a', 'toString' as CaseType))).toBe(
      'leyyo.text.case.unknown-type',
    );
  });

  it('[1.1.5] the error of an unknown type names it in its message, with a hint and a fix', () => {
    const error = (() => {
      try {
        textCase.to('a', 'dot-case' as CaseType);
      } catch (e) {
        return e;
      }
      return undefined;
    })();
    expect(error).toBeInstanceOf(DeveloperError);
    expect((error as DeveloperError).message).toContain('"dot-case" is not a CaseType');
    const params = (error as DeveloperError).params;
    expect(params['caseType']).toBe('dot-case');
    expect(params['hint']).toContain('textCase');
    expect(params['fix']).toContain('kebab-case');
  });
});

describe('[1.2] textCase.is', () => {
  it('[1.2.1] accepts a text already in the case', () => {
    for (const type of CaseTypeItems) {
      expect(textCase.is(FOO_BAR[type], type), type).toBe(true);
    }
  });

  it('[1.2.2] rejects texts in another case and other values', () => {
    expect(textCase.is('foo-bar', 'snake-case')).toBe(false);
    expect(textCase.is('foo--bar', 'kebab-case')).toBe(false);
    expect(textCase.is('fooBar ', 'camel-case')).toBe(false);
    expect(textCase.is('', 'camel-case')).toBe(false);
    expect(textCase.is(5, 'camel-case')).toBe(false);
  });
});

describe('[1.3] textCase.detect', () => {
  it('[1.3.1] gives every case a text is in', () => {
    expect(textCase.detect('foo-bar')).toEqual(['kebab-case']);
    expect(textCase.detect('Foo')).toEqual([
      'ada-case',
      'header-case',
      'pascal-case',
      'sentence-case',
      'train-case',
    ]);
    expect(textCase.detect('foo bar!')).toEqual([]);
    expect(textCase.detect(undefined)).toEqual([]);
  });
});

describe('[1.4] rules', () => {
  it('[1.4.1] ToCase converts texts and leaves other values', () => {
    expect(run(ToCase('kebab-case'), 'Hello World')).toBe('hello-world');
    expect(run(ToCase('const-case'), 'fooBar')).toBe('FOO_BAR');
    expect(run(ToCase('camel-case'), 5)).toBe(5);
  });

  it('[1.4.2] IsCase fails texts in another case', () => {
    expect(violation(IsCase('kebab-case'), 'foo-bar')).toBeUndefined();
    expect(violation(IsCase('kebab-case'), 'fooBar')).toBe('Must be in kebab-case');
    expect(violation(IsCase('kebab-case'), 5)).toBe('Must be in kebab-case');
  });

  it('[1.4.3] a type that is not a case fails as the decorator is made', () => {
    expect(developerKey(() => ToCase('dot-case' as CaseType))).toBe('leyyo.text.case.unknown-type');
    expect(developerKey(() => IsCase('dot-case' as CaseType))).toBe('leyyo.text.case.unknown-type');
  });

  it('[1.4.4] ToCase runs before IsCase', () => {
    class Topic {
      @Field('text') @ToCase('kebab-case') @IsCase('kebab-case') name!: string;
    }
    expect(parseInput<Topic>({ name: 'Order Created' }, Topic).name).toBe('order-created');
  });
});

describe('[1.5] library', () => {
  it('[1.5.1] re-exports change-case', () => {
    expect(changeCase.dotCase('fooBar')).toBe('foo.bar');
  });
});
