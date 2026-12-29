<!-- prettier-ignore-start -->
<!-- banner:start -->
```text
   ░██                        ░██
   ░██                        ░██
░████████░███████░██    ░██░████████
   ░██  ░██    ░██░██  ░██    ░██
   ░██  ░█████████ ░█████     ░██
   ░██  ░██       ░██  ░██    ░██
    ░████░███████░██    ░██    ░████

░█████████████  ░███████ ░████████  ░███████
░██   ░██   ░██░██    ░██░██    ░██░██    ░██
░██   ░██   ░██░██    ░██░██    ░██░██    ░██
░██   ░██   ░██░██    ░██░██    ░██░██    ░██
░██   ░██   ░██ ░███████ ░██    ░██ ░███████
```
<!-- banner:end -->
<!-- prettier-ignore-end -->

_Tools for generating slugs, converting letter case, and validating DTO text._

🟩 leyyo
🟩 monorepo

🟦 typescript

🟥 x-monorepo

# @leyyo/text-mono

Text tools of the Leyyo platform for Node.js: slugs and text cases. Each package wraps a
well-known library and adds the pipes and validators of DTO fields. The core (`@leyyo/core`) lives
in leyyo/common-mono and is installed from the registry. Each workspace versions on its own.

| Workspace                                                                | Package                                                              | What it is                                               |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------- | -------------------------------------------------------- |
| [slug](https://github.com/leyyo-dev/text-mono/tree/main/workspaces/slug) | [`@leyyo/text-slug`](https://www.npmjs.com/package/@leyyo/text-slug) | URL slugs: create, check, `@ToSlug`, `@IsSlug` (slugify) |
| [case](https://github.com/leyyo-dev/text-mono/tree/main/workspaces/case) | [`@leyyo/text-case`](https://www.npmjs.com/package/@leyyo/text-case) | text cases: convert, check, detect, `@ToCase`, `@IsCase` |

## Commands

| Command                    | What it does                                             |
| -------------------------- | -------------------------------------------------------- |
| `npm run check`            | typecheck, lint, format check, knip and the tests        |
| `npm run build`            | builds every workspace into its `dist/`                  |
| `npm test`                 | runs the tests of every workspace                        |
| `npm run test:dist`        | runs the tests against the built `dist/` output          |
| `npm run fix`              | formats and fixes lint problems                          |
| `leyyo commit "<message>"` | commits, raising the build number of every workspace     |
| `leyyo publish`            | pushes and publishes what the registry lacks (Verdaccio) |
