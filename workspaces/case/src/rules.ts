import { definePipe, defineValidator } from '@leyyo/core';
import type { CaseName } from '@leyyo/rule-types';
import { caseTypeCheck } from './case-type-check.ts';
import { textCase } from './text-case.ts';
import { FQN } from './leyyo/namespace.ts';

/** Fails as the decorator is made when `type` is no case and no alias. */
function checkType(type: CaseName): void {
  caseTypeCheck.nameOf(type, 'decorator');
}

/**
 * Turns a text into the case `type`, by its name or an alias (`ToCase('kebab')`, `ToCase('dash')`);
 * any other value stays as it is.
 */
export const ToCase = definePipe<CaseName>({
  fqn: FQN.of('ToCase'),
  mode: 'beforeValidate',
  validate: checkType,
  transform: (value, type) => (typeof value === 'string' ? textCase.to(value, type) : value),
});

/**
 * A non-empty text in the case `type`, by its name or an alias (`IsCase('kebab')`); any other value
 * fails. Its message names the case by its name, also for an alias.
 */
export const IsCase = defineValidator<CaseName>({
  fqn: FQN.of('IsCase'),
  primitive: 'string',
  validate: checkType,
  message: 'Must be in {{caseType}} case',
  check: (value, type) =>
    textCase.is(value, type) ? undefined : { caseType: caseTypeCheck.nameOf(type, 'decorator') },
});
