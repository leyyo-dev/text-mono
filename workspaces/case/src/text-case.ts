import { DeveloperError } from '@leyyo/core';
import {
  camelCase,
  capitalCase,
  constantCase,
  kebabCase,
  noCase,
  pascalCase,
  pascalSnakeCase,
  sentenceCase,
  snakeCase,
  trainCase,
} from 'change-case';
import { CaseTypeItems, type CaseType } from './case-type.ts';
import type { CaseOptions, TextCase } from './types.ts';

type Converter = (text: string, options?: CaseOptions) => string;

/** The function of `change-case` behind each case. */
const CONVERTERS: Readonly<Record<CaseType, Converter>> = {
  'ada-case': pascalSnakeCase,
  'camel-case': camelCase,
  'cobol-case': (text, options) => constantCase(text, { ...options, delimiter: '-' }),
  'const-case': constantCase,
  'header-case': capitalCase,
  'kebab-case': kebabCase,
  'pascal-case': pascalCase,
  'regular-case': noCase,
  'sentence-case': sentenceCase,
  'snake-case': snakeCase,
  'train-case': trainCase,
};

class TextCaseImpl implements TextCase {
  to(text: string, type: CaseType, options?: CaseOptions): string {
    return this._converterOf(type)(text, options);
  }

  is(value: unknown, type: CaseType, options?: CaseOptions): value is string {
    const converter = this._converterOf(type);
    return typeof value === 'string' && value !== '' && converter(value, options) === value;
  }

  detect(value: unknown, options?: CaseOptions): CaseType[] {
    return CaseTypeItems.filter((type) => this.is(value, type, options));
  }

  /** The converter of a case; a type from untyped code may not be one. */
  private _converterOf(type: CaseType): Converter {
    const converter = Object.hasOwn(CONVERTERS, type) ? CONVERTERS[type] : undefined;
    if (converter === undefined) {
      throw new DeveloperError('leyyo.text.case.unknown-type', {
        caseType: type,
        hint: 'textCase converts only between the cases of CaseType; a value from untyped code may be none of them.',
        fix: `Pass one of the CaseType values, e.g. textCase.to(text, 'kebab-case'), and check a type from outside first with (CaseTypeItems as readonly string[]).includes(type): ${CaseTypeItems.join(', ')}.`,
      });
    }
    return converter;
  }
}

/** Converts texts between cases, checks and detects their case. */
export const textCase: TextCase = new TextCaseImpl();
