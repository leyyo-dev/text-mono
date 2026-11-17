import type { PascalCaseOptions } from 'change-case';
import type { CaseName, CaseType } from '@leyyo/rule-types';

/**
 * Options of a conversion, as `change-case` takes them (`locale`, `split`, ...);
 * `mergeAmbiguousCharacters` applies to camel and pascal case only.
 */
export type CaseOptions = PascalCaseOptions;

/** Converts texts between cases, checks and detects their case. */
export interface TextCase {
  /**
   * `text` in the case `type`, given by its name or an alias: split into words (at case changes,
   * spaces and punctuation), then joined the way the case wants (`Hello world!` → `helloWorld` in
   * `camel`). Throws a `DeveloperError` (`leyyo.text.case.unknown-type`) for a type that is no
   * case and no alias.
   */
  to(text: string, type: CaseName, options?: CaseOptions): string;
  /**
   * Whether `value` is a non-empty text already in the case `type`, i.e. converting it changes
   * nothing. A single word fits several cases (`foo` is camel, kebab, snake and regular case).
   */
  is(value: unknown, type: CaseName, options?: CaseOptions): value is string;
  /** The cases `value` is in, by their names, in the order of `CaseTypeItems`; empty for none. */
  detect(value: unknown, options?: CaseOptions): CaseType[];
}
