import { DeveloperError } from '@leyyo/core';
import { CaseTypeItems, type CaseName, type CaseType } from '@leyyo/rule-types';
import { caseAlias } from './case-alias.ts';

/** Who received the type: the decorators (`ToCase`, `IsCase`) or `textCase`. */
type CaseTypeUser = 'decorator' | 'tool';
/** The check of a case that came from untyped code; not exported from the package. */
export interface CaseTypeCheck {
  /**
   * The name of the case given by its name or an alias.
   * @throws {DeveloperError} `leyyo.text.case.unknown-type` when it is neither.
   */
  nameOf(type: CaseName, user: CaseTypeUser): CaseType;
}

class CaseTypeCheckImpl implements CaseTypeCheck {
  nameOf(type: CaseName, user: CaseTypeUser): CaseType {
    const name = caseAlias.nameOf(type);
    if (name === undefined) {
      throw this._error(type, user);
    }
    return name;
  }

  /** The developer error of an unknown type, with the hint and fix of its user. */
  private _error(type: string, user: CaseTypeUser): DeveloperError {
    const values = CaseTypeItems.join(', ');
    if (user === 'decorator') {
      return new DeveloperError('leyyo.text.case.unknown-type', `"${type}" is not a CaseType`, {
        caseType: type,
        hint: 'ToCase and IsCase convert with the converter of a case, given by its name or an alias; other values have none.',
        fix: `Pass a case by its name or an alias, e.g. @ToCase('kebab') or @ToCase('dash'): ${values}.`,
      });
    }
    return new DeveloperError('leyyo.text.case.unknown-type', `"${type}" is not a CaseType`, {
      caseType: type,
      hint: 'textCase converts only between the cases, given by their names or aliases; a value from untyped code may be none of them.',
      fix: `Pass a case by its name or an alias, e.g. textCase.to(text, 'kebab'): ${values}.`,
    });
  }
}

/** Checks case types: `caseTypeCheck.nameOf(type, 'tool')`. */
export const caseTypeCheck: CaseTypeCheck = new CaseTypeCheckImpl();
