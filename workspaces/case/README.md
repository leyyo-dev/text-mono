<!-- prettier-ignore-start -->
<!-- banner:start -->
```text
   ░██                        ░██
   ░██                        ░██
░████████░███████░██    ░██░████████     ░███████  ░██████  ░███████  ░███████
   ░██  ░██    ░██░██  ░██    ░██░██████░██    ░██      ░██░██       ░██    ░██
   ░██  ░█████████ ░█████     ░██       ░██        ░███████ ░███████ ░█████████
   ░██  ░██       ░██  ░██    ░██       ░██    ░██░██   ░██       ░██░██
    ░████░███████░██    ░██    ░████     ░███████  ░█████░██░███████  ░███████
```
<!-- banner:end -->
<!-- prettier-ignore-end -->

🟩 leyyo
🟩 text
🟩 case
🟩 change-case
🟩 stable

🟦 typescript

🟥 x-be-component
🟥 x-mr-child

Stability: stable — follows semantic versioning from 1.0.

# @leyyo/text-case

Text cases for Node.js, wrapped around [`change-case`](https://github.com/blakeembrey/change-case):
convert, check and detect cases, and turn or check DTO fields with a pipe and a validator.

```bash
npm install @leyyo/core @leyyo/text-case
```

```ts
import { Field } from '@leyyo/core';
import { IsCase, textCase, ToCase } from '@leyyo/text-case';

textCase.to('Hello world!', 'camel'); // 'helloWorld'
textCase.is('order-created', 'kebab'); // true
textCase.to('content type', 'header'); // 'Content-Type' (header is an alias of train)
textCase.detect('foo_bar'); // ['snake']

class TopicDto {
  @Field('leyyo.core.PlainText')
  @ToCase('kebab')
  @IsCase('kebab')
  name!: string;
}
```

| `CaseType` | Example   | Aliases      | `change-case`           |
| ---------- | --------- | ------------ | ----------------------- |
| `camel`    | `fooBar`  |              | `camelCase`             |
| `pascal`   | `FooBar`  |              | `pascalCase`            |
| `snake`    | `foo_bar` | `underscore` | `snakeCase`             |
| `const`    | `FOO_BAR` | `screaming`  | `constantCase`          |
| `kebab`    | `foo-bar` | `dash`       | `kebabCase`             |
| `cobol`    | `FOO-BAR` |              | `constantCase` with `-` |
| `train`    | `Foo-Bar` | `header`     | `trainCase`             |
| `ada`      | `Foo_Bar` |              | `pascalSnakeCase`       |
| `title`    | `Foo Bar` | `label`      | `capitalCase`           |
| `sentence` | `Foo bar` |              | `sentenceCase`          |
| `regular`  | `foo bar` |              | `noCase`                |
| `dot`      | `foo.bar` |              | `dotCase`               |
| `colon`    | `foo:bar` |              | `noCase` with `:`       |
| `path`     | `foo/bar` | `slash`      | `pathCase`              |

`CaseType` and its aliases come from `@leyyo/rule-types`. An alias is accepted wherever a case is;
`detect` and the message of `IsCase` always give the name (`kebab`), never the alias (text-t20).

| Member                               | What it does                                                    |
| ------------------------------------ | --------------------------------------------------------------- |
| `textCase.to(text, type, options?)`  | the text in a case; the options of the library pass through     |
| `textCase.is(value, type, options?)` | whether a value is a non-empty text already in the case         |
| `textCase.detect(value, options?)`   | every case a value is in (`foo` is in several)                  |
| `CaseTypeItems`                      | every `CaseType`                                                |
| `@ToCase(type)`                      | pipe (`beforeValidate`): turns a text field into the case       |
| `@IsCase(type)`                      | validator (`leyyo.text.IsCase`): `Must be in {{caseType}} case` |
| `changeCase`                         | the library itself, re-exported (`changeCase.dotCase`, ...)     |

**Behaviour change (2026-12-25):** without the `locale` option a case never depends on the language of
the machine: `IŞIK` is `işik` in kebab case on a Turkish machine too, where it was `ışık`. Give
`locale: 'tr'` for Turkish casing (text-t38).

A type that is not a `CaseType` is a `DeveloperError` with the key `leyyo.text.case.unknown-type`;
for `@ToCase` and `@IsCase` it fails as the class is defined.

The English names of the cases are in `src/assets/i18n/en.json` under `leyyo.text.CaseType`
(`kebab`: `Kebab case`), shipped in `dist/assets/i18n/`.

Applications never install `change-case` themselves; they import it from here.
