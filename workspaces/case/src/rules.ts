import { definePipe, defineValidator, DeveloperError } from '@leyyo/core';
import { CaseTypeItems, type CaseType } from './case-type.ts';
import { textCase } from './text-case.ts';

/** Fails as the decorator is made when `type` is not a `CaseType`. */
function checkType(type: CaseType): void {
  if (!(CaseTypeItems as readonly string[]).includes(type)) {
    throw new DeveloperError('leyyo.text.case.unknown-type', {
      caseType: type,
      hint: 'ToCase and IsCase convert with the converter of a CaseType; other values have none.',
      fix: `Pass one of the CaseType values, e.g. @ToCase('kebab-case'): ${CaseTypeItems.join(', ')}.`,
    });
  }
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
