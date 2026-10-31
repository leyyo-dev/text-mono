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

🟩 leyyo
🟩 monorepo

🟦 typescript

🟥 x-monorepo

# @leyyo/text-mono

Text tools of the Leyyo platform for Node.js: slugs and text cases. Each package wraps a
well-known library and adds the pipes and validators of DTO fields. The core (`@leyyo/core`) lives
in leyyo/common-mono and is installed from the registry. All workspaces share one version.

| Workspace | Folder            | Package            | What it is                                               |
| --------- | ----------------- | ------------------ | -------------------------------------------------------- |
| slug      | `workspaces/slug` | `@leyyo/text-slug` | URL slugs: create, check, `@ToSlug`, `@IsSlug` (slugify) |
| case      | `workspaces/case` | `@leyyo/text-case` | text cases: convert, check, detect, `@ToCase`, `@IsCase` |

## Commands

| Command                     | What it does                                              |
| --------------------------- | --------------------------------------------------------- |
| `npm run check`             | typecheck, lint, format check, knip and the tests         |
| `npm run build`             | builds every workspace into its `dist/`                   |
| `npm test`                  | runs the tests of every workspace                         |
| `npm run test:dist`         | runs the tests against the built `dist/` output           |
| `npm run fix`               | formats and fixes lint problems                           |
| `npm run version:bump`      | raises the version of every workspace (the last number)   |
| `npm run publish:verdaccio` | publishes every workspace that is not in the registry yet |
