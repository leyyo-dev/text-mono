import {
  camelCase,
  capitalCase,
  constantCase,
  dotCase,
  kebabCase,
  noCase,
  pascalCase,
  pascalSnakeCase,
  pathCase,
  sentenceCase,
  snakeCase,
  trainCase,
} from 'change-case';
import { CaseTypeItems, type CaseName, type CaseType } from '@leyyo/rule-types';
import { caseTypeCheck } from './case-type-check.ts';
import type { CaseOptions, TextCase } from './types.ts';

type Converter = (text: string, options?: CaseOptions) => string;

/** The function of `change-case` behind each case. */
const CONVERTERS: Readonly<Record<CaseType, Converter>> = {
  camel: camelCase,
  pascal: pascalCase,
  snake: snakeCase,
  const: constantCase,
  kebab: kebabCase,
  cobol: (text, options) => constantCase(text, { ...options, delimiter: '-' }),
  train: trainCase,
  ada: pascalSnakeCase,
  title: capitalCase,
  sentence: sentenceCase,
  regular: noCase,
  dot: dotCase,
  colon: (text, options) => noCase(text, { ...options, delimiter: ':' }),
  path: pathCase,
};

class TextCaseImpl implements TextCase {
  to(text: string, type: CaseName, options?: CaseOptions): string {
    return this._convert(text, type, options);
  }

  /**
   * Without a `locale` the letters change alike on every machine: the library takes the locale of the
   * host, so a Turkish machine and a server gave other results for `I` and `İ`. The dot that `İ`
   * leaves behind (U+0307) goes, or the result would not be in its own case.
   */
  private _convert(text: string, type: CaseName, options?: CaseOptions): string {
    const converted = this._converterOf(type)(text, { locale: false, ...options });
    return converted.replaceAll('i\u0307', 'i');
  }

  is(value: unknown, type: CaseName, options?: CaseOptions): value is string {
    return (
      typeof value === 'string' && value !== '' && this._convert(value, type, options) === value
    );
  }

  detect(value: unknown, options?: CaseOptions): CaseType[] {
    return CaseTypeItems.filter((type) => this.is(value, type, options));
  }

  /** The converter of a case by its name or an alias; a type from untyped code may be neither. */
  private _converterOf(type: CaseName): Converter {
    return CONVERTERS[caseTypeCheck.nameOf(type, 'tool')];
  }
}

/** Converts texts between cases, checks and detects their case. */
export const textCase: TextCase = new TextCaseImpl();
