# 07 · External tools and platform features

Evidence levels are defined in the [index](README.md). Installed during the review: Node 24.19,
Vitest 4.1.10, Vite 8.2.1, vite-node 6.0.0, TypeScript 6.0.3, Playwright 1.60.0.

The claims in this file were checked against upstream documentation and release notes on
2026-12-03. "Documented" means the upstream source says so; "Measured" means a local
experiment. The sources are listed at the end.

The short answer to "is an external tool being overlooked?" is: one, the native TypeScript
compiler, and only for type checking. Everything else comes from features of tools that are
already installed.

## Adopt: already installed, measured locally

| Feature | Review measurement or baseline | Progress |
| --- | --- | --- |
| Vitest projects with `isolate: false` for the pure-logic tier | Unit loop about 30% faster from isolation alone | In PR #8 as item #3. [T2](03-test-performance.md) |
| A minimal Vite config for `vite-node` | Script start-up 2.0 s to 0.4 s | In PR #8 as item #4. [G2](04-gates-and-cli.md) |
| `vitest related` | Already used by `check:affected` | Affected-test routing improved in PR #8. Skill adoption remains pending. [A2](06-coding-agents.md) |

What the Vitest 4 documentation adds to the first row:

- The config key is `test.projects`. An inline project inherits nothing from the root config
  unless it sets `extends: true`. `isolate` and `pool` can be set per project, and the
  documentation shows exactly the pair proposed here: one isolated and one non-isolated
  project.
- `isolate: false` works with the `threads` and `forks` pools. The default pool is `forks`, so
  the pure-logic project sets `pool: 'threads'` in its configuration.
- Setup files run before each test file even without isolation, not once per worker. A setup
  file that resets the random seed therefore does what T2 needs.
- A module that is already cached is not mocked. This is the documented reason for the one
  `vi.mock` failure in the measurement.
- `--sequence.shuffle.files` shuffles file order and `--sequence.seed` reproduces an order.
  Shuffling disables the default ordering that starts long files first, so a shuffled run is a
  correctness probe and not a timing reference.
- The JSON reporter has no per-file duration field. A file budget check has to compute
  `endTime - startTime`.

## Consider

### The native TypeScript compiler, for type checking only

**Documented; not tried locally.** TypeScript 7.0, the native compiler, was released on
2026-07-08 and is described as ready for production. The announcement states a speed-up of 8
to 12 times on full builds. Here a cold type check takes 24–34 s locally and 33 s in every CI
run, because CI has no incremental cache; a warm incremental check takes 3–5 s.

Two things prevent a plain upgrade:

- TypeScript 7.0 has no programmatic API; 7.1 is announced to add one. The harness uses the
  API at run time in the import walkers, the type parser and the source scanners. Those have
  to stay on TypeScript 6 for now.
- Options that 6.0 deprecates are errors in 7.0. The current `tsconfig.json` uses none of the
  ones named in the announcement, but this needs a trial run.

- **Proposal:** a one-hour trial. Install TypeScript 7 beside TypeScript 6 and use it only for
  `check:types`. Whether `--noEmit` together with `incremental` is supported could not be
  confirmed; without it the cold figure applies every time, which is still an improvement if
  the stated factor holds.
- **Gain if it holds:** roughly half a minute per CI run and per cold local check.

### Node's built-in type stripping

**Measured locally and documented.** Node runs `.ts` files directly; the feature is stable from
Node 24.12. `validate-docs.ts` takes 0.6 s that way and 3.5 s under `vite-node`. The other
scripts stop at two things: five constructor parameter properties in `src/lib`, and type-only
imports written without `import type`. The compiler options `erasableSyntaxOnly` and
`verbatimModuleSyntax` enforce both from then on, and the lint rule
`@typescript-eslint/consistent-type-imports` can rewrite the imports automatically.

The documented limits matter here:

- `.tsx` files cannot be run. A script whose import closure reaches a `.tsx` file has to stay
  on a Vite-based runner. No script does today ([04](04-gates-and-cli.md) G2).
- `tsconfig.json` is ignored, relative imports need their file extension, and nothing under
  `node_modules` is stripped.

There is also a reason to look beyond the speed. The `vite-node` README says the package "has
finished its mission" and points new projects to Vite's environment module runner, which is a
programmatic API without a command-line runner. `vite-node` 6 works with Vite 8 and is not
deprecated, so nothing is urgent. But 39 of the 46 npm scripts depend on it, and plain Node is
the runner with a future for the scripts that do not need `.tsx`.

- **Side benefit:** reliable `import type` syntax is what makes
  [08](08-intrusive-options.md) I1 fully effective.

### Three mechanical rules, hosted in the existing scanners

The repository has no lint configuration, and it does not need a linter for its domain rules:
`implementation-contracts.ts` already walks the TypeScript syntax tree. Three harness rules
found in this review are of the same mechanical kind and could be added there without a new
dependency:

- no `localeCompare` in modules that compute persisted or published hashes
  ([01](01-harness-structure.md) S7);
- no `process.argv` outside `cli.ts` ([01](01-harness-structure.md) S6);
- no `process.exit` in `src/lib` or inside an exported `main` ([04](04-gates-and-cli.md) G1).

A general linter becomes worthwhile only if this list keeps growing, or as a one-off vehicle
for the automatic `import type` rewrite.

### A one-off dead-export scan

**Documented; not tried locally.** `knip --production` analyses only the entry and project
patterns marked with `!` and excludes tests, so exports used only by tests show up as unused.
It has no dedicated report for them. Its documentation says nothing about a Vite root in a
subdirectory, which is this repository's layout.

This review found three sets of exports without a production importer by hand: the legacy
transaction API, `resolvePairCapabilities`, and `matchTarget` with `matchesTarget`. The last
pair turned out to be a deliberate test probe ([01](01-harness-structure.md) S5), which shows
the limit of such a scan. A single run before the cleanup in [02](02-labelling-rollout.md) L2
would show whether there are more candidates. It is not worth a permanent gate.

### Parallel CI jobs and test shards

**Documented; CI timings measured in [04](04-gates-and-cli.md) G11.** `--shard=<index>/<count>`
splits by file. The Vitest documentation contains a GitHub Actions matrix example that writes
blob reports per shard and merges them with `--merge-reports` in a final job.

### Vitest 5

Vitest 5 is the current line; the repository is on 4.1. The upgrade was not assessed.

## Reject

| Candidate | Reason |
| --- | --- |
| Vitest `experimental.fsModuleCache` | **Measured:** no difference between a cold and a warm run. **Documented:** it persists transformed files only, and for full runs "parallelization already mitigates the cost". Module evaluation dominates here. |
| A different Vitest worker pool | Not measured. The suite already uses the thread pool, and nothing in the measurements points at the pool; see [03](03-test-performance.md). |
| A database (for example `node:sqlite`) for the generation manifest | **Measured:** parsing the 51 MB file takes 0.1–0.3 s. A database would change the store contract to save nothing. |
| Git object IDs in place of content hashes | **Measured:** listing the index takes about 230 ms; hashing all harness files takes 26 ms. |
| A generic build-graph tool (task runners with file-hash caches) | The repository's graph is semantic: labels, capabilities, match tuples, shards. Such tools would replace file hashing, which is the cheapest part, and none of the valuable part. |
| A general linter in place of the source scanners | The scanners are syntax-tree based and carry the project's rule IDs. |
| Replacing `vite-node` with Vite's module runner now | The successor has no command-line runner and its API is still a release candidate. |

## Sources

Read on 2026-12-03:

- Vitest 4: `v4.vitest.dev/guide/improving-performance`, `/config/isolate`,
  `/config/setupfiles`, `/guide/projects`, `/config/sequence`, `/config/experimental`,
  `/guide/reporters`.
- Node: `nodejs.org/docs/latest-v24.x/api/typescript.html`.
- TypeScript: `typescriptlang.org/tsconfig/erasableSyntaxOnly.html`,
  `typescriptlang.org/tsconfig/verbatimModuleSyntax.html`,
  `devblogs.microsoft.com/typescript/announcing-typescript-7-0/`.
- typescript-eslint: `typescript-eslint.io/rules/consistent-type-imports/`.
- knip: `knip.dev/features/production-mode`, `knip.dev/reference/plugins/vite`.
- vite-node: the 6.0.0 README on `unpkg.com`, and `vite.dev/guide/api-environment-frameworks`.
