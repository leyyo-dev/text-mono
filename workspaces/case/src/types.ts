import type { PascalCaseOptions } from 'change-case';
import type { CaseType } from './case-type.ts';

/**
 * Options of a conversion, as `change-case` takes them (`locale`, `split`, ...);
 * `mergeAmbiguousCharacters` applies to camel and pascal case only.
 */
export type CaseOptions = PascalCaseOptions;

/** Converts texts between cases, checks and detects their case. */
export interface TextCase {
  /**
   * `text` in the case `type`: split into words (at case changes, spaces and punctuation), then
   * joined the way the case wants (`Hello world!` → `helloWorld` in `camel-case`). Throws a
   * `DeveloperError` (`leyyo.text.case.unknown-type`) for a type that is not a `CaseType`.
   */
  to(text: string, type: CaseType, options?: CaseOptions): string;
  /**
   * Whether `value` is a non-empty text already in the case `type`, i.e. converting it changes
   * nothing. A single word fits several cases (`foo` is camel, kebab, snake and regular case).
   */
  is(value: unknown, type: CaseType, options?: CaseOptions): value is string;
  /** The cases `value` is in, in the order of `CaseTypeItems`; empty for none. */
  detect(value: unknown, options?: CaseOptions): CaseType[];
}
