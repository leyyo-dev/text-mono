<!-- prettier-ignore-start -->
<!-- banner:start -->
```text
   ░██                        ░██                 ░██
   ░██                        ░██                 ░██
░████████░███████░██    ░██░████████     ░███████ ░██░██    ░██ ░████████
   ░██  ░██    ░██░██  ░██    ░██░██████░██       ░██░██    ░██░██    ░██
   ░██  ░█████████ ░█████     ░██        ░███████ ░██░██    ░██░██    ░██
   ░██  ░██       ░██  ░██    ░██              ░██░██░██   ░███░██   ░███
    ░████░███████░██    ░██    ░████     ░███████ ░██ ░█████░██ ░█████░██
                                                                      ░██
                                                                ░███████
```
<!-- banner:end -->
<!-- prettier-ignore-end -->

🟩 leyyo
🟩 text
🟩 slug
🟩 slugify
🟩 stable

🟦 typescript

🟥 x-be-component
🟥 x-mr-child

Stability: stable — follows semantic versioning from 1.0.

# @leyyo/text-slug

URL slugs (`hello-world`) for Node.js, wrapped around
[`@sindresorhus/slugify`](https://github.com/sindresorhus/slugify): create and check slugs, and
turn or check DTO fields with a pipe and a validator.

```bash
npm install @leyyo/core @leyyo/text-slug
```

```ts
import { Field } from '@leyyo/core';
import { IsSlug, slug, ToSlug } from '@leyyo/text-slug';

slug.create('Hello World!'); // 'hello-world'
slug.create('Çağrı Şükrü İğne'); // 'cagri-sukru-igne'
slug.create('5 € & 3%'); // '5-euro-and-3-percent'
slug.create('Hello World', { separator: '_' }); // 'hello_world'
slug.is('hello-world'); // true

class PageDto {
  @Field('leyyo.core.PlainText')
  @ToSlug()
  @IsSlug()
  path!: string; // 'About Us' → 'about-us'
}
```

| Member                          | What it does                                                            |
| ------------------------------- | ----------------------------------------------------------------------- |
| `slug.create(text, options?)`   | the slug of a text; the options of the library pass through as they are |
| `slug.is(value)`                | whether a value is a slug of the default shape                          |
| `@ToSlug(options?)`             | pipe (`beforeValidate`): turns a text field into its slug               |
| `@IsSlug()`                     | validator (`leyyo.text.IsSlug`): `Must be a slug`                       |
| `slugify`, `slugifyWithCounter` | the library itself, re-exported                                         |

Currency symbols and a few signs become words (`$` → `dollar`, `€` → `euro`, `₺` → `lira`, `%` →
`percent`, `+` → `plus`, `@` → `at`), where the library alone would drop them or keep one letter
(`€` → `e`). `customReplacements` adds to them and wins over them.

Turkish letters are written the Turkish way (`ölçü` → `olcu`, `İstanbul` → `istanbul`), where the
library alone follows German rules (`ü` → `ue`, `ö` → `oe`). For German slugs, pass
`customReplacements: [['ü', 'ue'], ['ö', 'oe']]`; avoid `locale: 'tr'`, with which the library
drops `İ` and `I`.

`@IsSlug` gives `pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$'` as its `json-schema` property, so API
documents show the shape.

Applications never install `@sindresorhus/slugify` themselves; they import it from here.
