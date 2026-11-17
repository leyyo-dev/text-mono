# Todo

## Docs out of date (user, 2026-11-17)

Found while writing `docs/use-cases.md`; the code is right, the docs follow it.

- [1][mid] The README of `@leyyo/text-case` keys the case names as `kebab-case: Kebab case` under
  `leyyo.text.CaseType`; the key in `en.json` is `kebab`.
- [2][mid] The READMEs of text-mono still write `@Field('text')`; use `leyyo.core.PlainText`.
