import { definePipe, defineValidator } from '@leyyo/core';
import type { CaseType } from './case-type.ts';
import { caseTypeCheck } from './case-type-check.ts';
import { textCase } from './text-case.ts';

/** Fails as the decorator is made when `type` is not a `CaseType`. */
function checkType(type: CaseType): void {
  caseTypeCheck.assert(type, 'decorator');
}

/** Turns a text into the case `type` (`ToCase('kebab-case')`); any other value stays as it is. */
export const ToCase = definePipe<CaseType>({
  fqn: 'leyyo.text.ToCase',
  mode: 'beforeValidate',
  validate: checkType,
  transform: (value, type) => (typeof value === 'string' ? textCase.to(value, type) : value),
});

/** A non-empty text in the case `type` (`IsCase('kebab-case')`); any other value fails. */
export const IsCase = defineValidator<CaseType>({
  fqn: 'leyyo.text.IsCase',
  validate: checkType,
  message: 'Must be in {{caseType}}',
  check: (value, type) => (textCase.is(value, type) ? undefined : { caseType: type }),
});
