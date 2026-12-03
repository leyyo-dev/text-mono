# Use cases

The reasons behind features, written down when they were decided, so the examples, the tutorials
and the getting-started guide (Phase 6 of leyyo/common-mono's `docs/todo.md`) can tell the story
behind each API. One section per feature: the situation, what NestJS does, what Leyyo offers and
what it brings.

## Slugs that read right in Turkish and with currency signs

**Situation.** A shop turns product names into URL paths: `Çağrı Şükrü İğne`, `5 € & 3%`. The path
must be readable, the same on every service, and a field that holds a slug must be checked.

**In NestJS.** A team installs `slugify` or `@sindresorhus/slugify` in each service and writes its
own `@Transform` and a class-validator `@Matches` for the shape. `@sindresorhus/slugify` follows
German rules (`ü` → `ue`) and drops or shortens currency signs (`€` → `e`); `locale: 'tr'` drops
`İ` and `I`.

**What Leyyo offers.** `@leyyo/text-slug` wraps `@sindresorhus/slugify`: Turkish letters are
written the Turkish way, currency symbols and a few signs become words, and a pipe and a validator
turn and check DTO fields.

```ts
slug.create('Çağrı Şükrü İğne'); // 'cagri-sukru-igne'
slug.create('5 € & 3%'); // '5-euro-and-3-percent'

class PageDto {
  @Field('leyyo.core.PlainText')
  @ToSlug()
  @IsSlug()
  path!: string; // 'About Us' → 'about-us'
}
```

**What it brings.**

- Readable slugs in Turkish without per-service replacement tables; `customReplacements` still adds
  to them and wins (German slugs: `[['ü', 'ue'], ['ö', 'oe']]`).
- `@IsSlug` gives its pattern as its `json-schema` property, so API documents show the shape.
- The same slug on every service, since every service uses the same package.

**text-u3**

## Text cases as one type with names and aliases (2026-11-15)

**Situation.** A topic name must be kebab-case, an environment key constant case, a header name
train case. Fields that hold such names should be checked, converted where wanted, and shown in API
documents and messages by the name of their case.

**In NestJS.** `change-case` converts; checking a case is a hand-written regular expression per
case in a class-validator `@Matches`, and every team names the cases its own way.

**What Leyyo offers.** `@leyyo/text-case` wraps `change-case` with fourteen named cases
(`camel`, `pascal`, `snake`, `const`, `kebab`, `cobol`, `train`, `ada`, `title`, `sentence`,
`regular`, `dot`, `colon`, `path`) and their aliases (`dash`, `screaming`, `header`, ...):
`textCase.to`, `textCase.is`, `textCase.detect`, the pipe `@ToCase` and the validator `@IsCase`. On
a type, `Cased<'kebab'>` of `@leyyo/rule-types` implies the validator.

```ts
textCase.to('content type', 'header'); // 'Content-Type' (header is an alias of train)
textCase.detect('foo_bar'); // ['snake']

class TopicDto {
  @Field('leyyo.core.PlainText')
  @ToCase('kebab')
  @IsCase('kebab')
  name!: string;
}

interface TopicInput {
  name: Cased<'kebab'>; // checked, never changed
}
```

**What it brings.**

- One vocabulary of cases in code, OpenAPI, messages and the catalog; an alias is accepted, the
  name (`kebab`) is always what is shown.
- An unknown case fails as the class is defined (`leyyo.text.case.unknown-type`), not on the first
  request.
- The names of the cases have texts (`leyyo.text.CaseType`), so a front end can show them.

**Why it is shaped this way.** One type with a parameter, never one type per case: `CamelCase`
would read as a transformer like TypeScript's `Uppercase<S>` and clash with type-fest's
`CamelCase<S>`. `Cased` only checks; turning `"Foo Bar"` into `"fooBar"` would make a wrong input
another valid value, so who wants it writes `Cased<'camel'> & leyyo.ToCase<'camel'>`.
`CaseType` lives in `@leyyo/rule-types`, so the tool depends on the types, never the other way.

**text-u4**

## Libraries wrapped once, never installed by the application

**Situation.** Ten services each install their own version of a slug or case library, and the
same name comes out differently in two of them.

**In NestJS.** Each service installs the libraries it needs and wraps them in its own helpers;
versions drift between services.

**What Leyyo offers.** Each package of leyyo/text-mono installs its library and re-exports it
(`slugify`, `slugifyWithCounter`, `changeCase`); the application imports it from there and never
installs it itself. `@leyyo/core` is a peer dependency, so the process holds one copy of it.

```ts
import { changeCase } from '@leyyo/text-case';

changeCase.dotCase('fooBar'); // 'foo.bar'
```

**What it brings.**

- One version of each library per platform release, the same output on every service.
- The library's full API stays reachable; Leyyo adds rules, never hides them.

**text-u5**
