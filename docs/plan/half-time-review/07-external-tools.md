# 07 · External tools and platform features

Evidence levels are defined in the [index](README.md). Installed during the review: Node 24.19,
Vitest 4.1.10, Vite 8.2.1, vite-node 6.0.0, TypeScript 6.0.3, Playwright 1.60.0.

Nothing in this file was verified against current upstream documentation or releases. Items
that rest on general knowledge and not on a local experiment are marked **unverified**.

The short answer to "is an external tool being overlooked?" is no. The largest gains come from
features of tools that are already installed.

## Adopt: already installed, measured locally

| Feature | Effect | Where |
| --- | --- | --- |
| Vitest projects with `isolate: false` for the pure-logic tier | Unit loop 117 s to 81 s before any other change; three files need a fix or stay isolated | [03](03-test-performance.md) T2 |
| A minimal Vite config for `vite-node` | Script start-up 2.0 s to 0.4 s | [04](04-gates-and-cli.md) G2 |
| `vitest related` | Already used by `check:affected`; the skills do not use it yet | [06](06-coding-agents.md) A2 |

## Consider

### Node's built-in type stripping

**Measured.** Node 24 runs `.ts` files directly. `validate-docs.ts` takes 0.6 s that way and
3.5 s under `vite-node`. Two things stop the other scripts: five constructor parameter
properties in `src/lib`, and type-only imports written without `import type`. The compiler
options `erasableSyntaxOnly` and `verbatimModuleSyntax` enforce both from then on.

- **To verify before committing to it:** that no script path imports a `.tsx` file or depends
  on Vite's module resolution.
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

A general linter becomes worthwhile only if this list keeps growing.

### A one-off dead-export scan

**Unverified.** A tool such as `knip` reports exports without importers. This review found
three sets of exports without a production importer by hand: the legacy transaction API,
`resolvePairCapabilities`, and `matchTarget` with `matchesTarget`. The last pair turned out to
be a deliberate test probe ([01](01-harness-structure.md) S5), which shows the limit of such a
scan. A single run before the cleanup in [02](02-labelling-rollout.md) L2 would show whether
there are more candidates. It is not worth a permanent gate: exports used only by tests need
manual judgement each time.

### The native TypeScript compiler

**Unverified.** A cold `tsc --noEmit` takes 34 s, a warm incremental one 5 s. A faster compiler
would help CI and cold starts only. Low priority while the incremental cache works.

### Parallel CI jobs and test shards

**Not timed.** The quality-gates action runs build, tests and checks in one serial job. A job
matrix and Vitest's `--shard` option are standard features. See [04](04-gates-and-cli.md) G11.

## Reject

| Candidate | Reason |
| --- | --- |
| Vitest `experimental.fsModuleCache` | **Measured:** no difference between a cold and a warm run. Module evaluation dominates, not transformation. |
| A different Vitest worker pool | Not measured. The suite already uses the thread pool, and nothing in the measurements points at the pool; see [03](03-test-performance.md). |
| A database (for example `node:sqlite`) for the generation manifest | **Measured:** parsing the 51 MB file takes 0.1–0.3 s. A database would change the store contract to save nothing. |
| Git object IDs in place of content hashes | **Measured:** listing the index takes about 230 ms; hashing all harness files takes 26 ms. |
| A generic build-graph tool (task runners with file-hash caches) | The repository's graph is semantic: labels, capabilities, match tuples, shards. Such tools would replace file hashing, which is the cheapest part, and none of the valuable part. |
| A general linter in place of the source scanners | The scanners are syntax-tree based and carry the project's rule IDs. |
