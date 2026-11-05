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

🟦 typescript

🟥 x-be-component
🟥 x-mr-child

# @leyyo/text-case

Text cases for Node.js, wrapped around [`change-case`](https://github.com/blakeembrey/change-case):
convert, check and detect cases, and turn or check DTO fields with a pipe and a validator.

```bash
npm install @leyyo/core @leyyo/text-case
```

```ts
import { Field } from '@leyyo/core';
import { IsCase, textCase, ToCase } from '@leyyo/text-case';

textCase.to('Hello world!', 'camel-case'); // 'helloWorld'
textCase.is('order-created', 'kebab-case'); // true
textCase.detect('foo_bar'); // ['snake-case']

class TopicDto {
  @Field('text') @ToCase('kebab-case') @IsCase('kebab-case') name!: string;
}
```

| `CaseType`      | Example   | `change-case`           |
| --------------- | --------- | ----------------------- |
| `ada-case`      | `Foo_Bar` | `pascalSnakeCase`       |
| `camel-case`    | `fooBar`  | `camelCase`             |
| `cobol-case`    | `FOO-BAR` | `constantCase` with `-` |
| `const-case`    | `FOO_BAR` | `constantCase`          |
| `header-case`   | `Foo Bar` | `capitalCase`           |
| `kebab-case`    | `foo-bar` | `kebabCase`             |
| `pascal-case`   | `FooBar`  | `pascalCase`            |
| `regular-case`  | `foo bar` | `noCase`                |
| `sentence-case` | `Foo bar` | `sentenceCase`          |
| `snake-case`    | `foo_bar` | `snakeCase`             |
| `train-case`    | `Foo-Bar` | `trainCase`             |

| Member                               | What it does                                                |
| ------------------------------------ | ----------------------------------------------------------- |
| `textCase.to(text, type, options?)`  | the text in a case; the options of the library pass through |
| `textCase.is(value, type, options?)` | whether a value is a non-empty text already in the case     |
| `textCase.detect(value, options?)`   | every case a value is in (`foo` is in several)              |
| `CaseTypeItems`                      | every `CaseType`                                            |
| `@ToCase(type)`                      | pipe (`beforeValidate`): turns a text field into the case   |
| `@IsCase(type)`                      | validator (`leyyo.text.IsCase`): `Must be in {{caseType}}`  |
| `changeCase`                         | the library itself, re-exported (`changeCase.dotCase`, ...) |

A type that is not a `CaseType` is a `DeveloperError` with the key `leyyo.text.case.unknown-type`;
for `@ToCase` and `@IsCase` it fails as the class is defined.

The English names of the cases are in `src/assets/i18n/en.json` under `leyyo.text.CaseType`
(`kebab-case`: `Kebab case`), shipped in `dist/assets/i18n/`.

Applications never install `change-case` themselves; they import it from here.
