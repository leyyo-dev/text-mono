import { DeveloperError } from '@leyyo/core';
import { CaseTypeItems, type CaseType } from './case-type.ts';

/** Who received the type: the decorators (`ToCase`, `IsCase`) or `textCase`. */
type CaseTypeUser = 'decorator' | 'tool';

/** The check of a `CaseType` that came from untyped code; not exported from the package. */
class CaseTypeCheck {
  /**
   * Throws when `type` is not a `CaseType`.
   * @throws {DeveloperError} `leyyo.text.case.unknown-type`.
   */
  assert(type: CaseType, user: CaseTypeUser): void {
    if (!(CaseTypeItems as readonly string[]).includes(type)) {
      throw this._error(type, user);
    }
  }

  /** The developer error of an unknown type, with the hint and fix of its user. */
  private _error(type: CaseType, user: CaseTypeUser): DeveloperError {
    const values = CaseTypeItems.join(', ');
    return new DeveloperError(
      'leyyo.text.case.unknown-type',
      `"${type}" is not a CaseType`,
      user === 'decorator'
        ? {
            caseType: type,
            hint: 'ToCase and IsCase convert with the converter of a CaseType; other values have none.',
            fix: `Pass one of the CaseType values, e.g. @ToCase('kebab-case'): ${values}.`,
          }
        : {
            caseType: type,
            hint: 'textCase converts only between the cases of CaseType; a value from untyped code may be none of them.',
            fix: `Pass one of the CaseType values, e.g. textCase.to(text, 'kebab-case'), and check a type from outside first with (CaseTypeItems as readonly string[]).includes(type): ${values}.`,
          },
    );
  }
}

/** Checks case types: `caseTypeCheck.assert(type, 'tool')`. */
export const caseTypeCheck = new CaseTypeCheck();
