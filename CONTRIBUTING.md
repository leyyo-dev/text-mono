# Contributing

Leyyo monorepo of text tools for Node.js (the leyyo `mon` rules). Every tool lives in
`workspaces/{role}` and is published as `@leyyo/text-{role}` (`workspaces/slug` is
`@leyyo/text-slug`). The root `workspaces` field lists them in build order. The developer tools
(bump, commit, publish, banner) come from the global leyyo CLI (`npm i -g @leyyo/cli-runner`);
nothing a CI runs needs it.

## Wrapping, not writing

Slugs, text cases and the like are solved problems. Every package wraps one well-known library
and adds only what Leyyo needs around it: one instance with a small API, the pipes and validators
of DTO fields, and errors of `@leyyo/core`.

| Package            | Wraps                   |
| ------------------ | ----------------------- |
| `@leyyo/text-slug` | `@sindresorhus/slugify` |
| `@leyyo/text-case` | `change-case`           |

- The wrapped library is a dependency of its package only, and the package re-exports it
  (`import { slugify } from '@leyyo/text-slug'`). Applications never install it themselves.
- Behavior comes from the library; options of the library are passed through as they are. Never
  write own conversion code next to it; a missing case goes to the library's options first.

## Dependencies

- `@leyyo/core` comes from the registry (leyyo/common-mono publishes it). It is a peer dependency
  of every package, and a dev dependency for its own tests.
- There is no `text-contracts` and no `text-types`: the packages share nothing but `@leyyo/core`.
  `@leyyo/text-case` also takes `CaseType` and its aliases from `@leyyo/rule-types` of
  leyyo/rule-mono (a peer dependency), which has no runtime code but the list; it registers the
  list as `leyyo.text.CaseType`, since the types package has no core.
- Inside this repository packages resolve to their source through the `@leyyo/text-mono`
  condition (tsconfig `customConditions`, Vitest `resolve.conditions`), in builds to `dist/`.

## Code

The code rules of leyyo/common-mono's `CONTRIBUTING.md` apply here as they are: English, JSDoc on
every export, `.ts` extensions in relative imports, `import type`, full strictness, no `any`,
standard TC39 decorators, `@leyyo/core` imported first.

- Every package defines decorators, so it registers itself with `packageGuard` of `@leyyo/core`
  in its own `guard.ts`, imported first by `index.ts`; a second copy fails before it defines them
  again.
- Mistakes of the caller are `DeveloperError`s with a key under the package:
  `leyyo.text.{role}.{mistake}`. Pipes and validators have FQNs under `leyyo.text`.
- Exported literals have English texts in `src/assets/i18n/en.json`, one root key per FQN
  (`leyyo.text.CaseType`), checked by the package's `test/texts.test.ts` (the leyyo `txt` rule). A
  package with texts registers with `packageGuard.register(name, import.meta.url)`.

## Tests

- Vitest; tests live in each package's `test/` folder as `*.test.ts`, named by their id
  (`[text-t12] ...`, numbers from `commands/next-id.cjs` of leyyo/common-mono).
- `describe`/`test` are imported from `vitest` (never `it`); assertions use `node:assert`
  (`import { strict as assert } from 'node:assert'`), and `testMatch` of `@leyyo/core/testing`
  where it has no form (`same`, `like`, `error`, `anyOf`, `text`, `someOf`). Never Vitest's
  `expect`; ESLint asks for `test` and for an assertion in every test.
- Every package tests its guard in `test/guard.test.ts`, with `guardSuite` of `@leyyo/test/vitest`;
  the errors a call throws are read with `testTool` of `@leyyo/core/testing`.
- Test runs are quiet: console output shows only for failing tests, and test workers write
  nothing to stdout (`vitest.setup.ts`).

## Before committing

`npm run check` must pass. Packages version on their own: every commit raises the version of each
package it changes and leaves the others as they are. Stage the files (`git add`), then
`leyyo commit "<message>"` raises the build number of the changed packages when needed
(`leyyo bump minor -w <workspace>` and the like for a bigger step). The pre-commit hook
(`leyyo guard`) refuses a commit that leaves a changed package at its version in `HEAD` or moves the
version of a package that did not change.
