import { CaseTypeItems, type CaseAliases, type CaseType } from '@leyyo/rule-types';

/** The name each alias stands for; its type keeps it equal to `CaseAliases` of the types. */
const ALIASES: CaseAliases = {
  underscore: 'snake',
  screaming: 'const',
  dash: 'kebab',
  header: 'train',
  label: 'title',
  slash: 'path',
};
/** Turns a case given by its name or an alias into its name; not exported from the package. */
export interface CaseAlias {
  /** The name of the case, or `undefined` when the value is no case and no alias. */
  nameOf(type: string): CaseType | undefined;
}

class CaseAliasImpl implements CaseAlias {
  nameOf(type: string): CaseType | undefined {
    if ((CaseTypeItems as readonly string[]).includes(type)) {
      return type as CaseType;
    }
    return Object.hasOwn(ALIASES, type) ? ALIASES[type as keyof CaseAliases] : undefined;
  }
}

/** Resolves aliases of the cases: `caseAlias.nameOf('dash')` is `'kebab'`. */
export const caseAlias: CaseAlias = new CaseAliasImpl();
