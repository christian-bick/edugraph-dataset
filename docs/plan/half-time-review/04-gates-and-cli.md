# 04 · Repository checks, CLI start-up, catalog loading and CI wiring

Evidence levels are defined in the [index](README.md). Timings were taken on the review machine
(16 logical CPUs, Node 24.19) and are single runs.

## G1–G2 implementation

Implemented on `feat/review-fixes` on 2026-12-03 and included in
[PR #8](https://github.com/christian-bick/edugraph-dataset/pull/8). CLI commands use
`vite.node.config.js`.
`npm run check` runs TypeScript and documentation validation as children alongside five
checks in the main CLI process.
The standards and annotation steps reuse model catalogs, and both dataset checks use the
same pinned snapshot per spec. The command keeps its seven steps in order and names failed
steps in its summary. The existing npm commands and scope flags still apply.

On this checkout with a warm type-check cache and a generated CCSS dataset, `npm run check`
fell from **105.8 s to 41.9 s**. `npm run check:docs` fell from **5.3 s to 1.9 s** and
`npm run show:imp-todos` from **7.1 s to 1.5 s**. Full-check diagnostics matched after
accounting for npm startup messages and stdout/stderr ordering. These are individual runs.
The browser build and all 10,599 isolated tests passed with generator coverage. An unknown
spec exercised the failure summary and the dataset skip path with exit code 1.

Review follow-up moved documentation validation to its own process after a delayed response
showed that catalog work could trigger a false fetch timeout. It also clarified the failed-step
summary, restored the direct annotation audit command, and gave both Vite configs explicit
`check:affected` routes. A local response sent after 2.5 seconds passed validation during a
six-second stall in the main process. The in-process control timed out. The direct and npm
strict CCSS audits produced identical reports, and `npm run check` passed in 38.1 seconds.

The measurements below describe the original review baseline.

## Measured baseline

| Command or step | Time |
| --- | --- |
| A script that prints one line, under `vite-node` with the project config | 2.0–2.7 s |
| The same with a two-line Vite config (no React, Tailwind or explorer plugins) | 0.4 s |
| The same under plain `node` (Node 24 strips types natively) | 0.1 s |
| Importing `src/lib/generation.ts` | 1.7–2.3 s; 0.6 s with the lean config |
| Loading both catalogs (187 generators, 342 views) | 8–9 s |
| `tsc --noEmit`, warm incremental / cold | 5 s / 34 s |
| `check:docs` | 3.5 s under `vite-node`; 0.6 s under plain `node` |
| `check:labels` | 4.1 s |
| `check:generator-view-specs` | 18.8 s |
| `check:standards-spec -- --spec=ccss` | 22.2 s |
| `report:splits -- --spec=ccss` | 5.3 s |
| `audit:label-dependencies -- --spec=ccss --strict` | 25.4 s |
| `check:affected -- --plan-only` with nothing changed | 4.6 s |
| `show:matching -- --spec=ccss` | 21.4 s |

A repeat on 2026-12-03 timed `npm run check` as a whole and several steps again. The steps ran
faster than in the table above, which was taken earlier under different machine conditions:

| Command or step, repeat | Time |
| --- | --- |
| `npm run check`, warm type-check cache | 72 s |
| `npm run check`, no type-check cache (two runs) | 88 s and 90 s |
| `tsc --noEmit`, warm / build info deleted | 3.3 s / 24 s |
| `check:generator-view-specs` | 15.2 s |
| `check:standards-spec -- --spec=ccss` | 16.8 s |
| `show:matching -- --spec=ccss` | 17.4 s |
| `report:splits -- --spec=ccss` | 4.0 s |
| `check:labels`, `check:docs` | 3.6 s, 3.3 s |

`npm run check` runs its seven steps one after another. A catalog-loading command pays roughly
12 s before it does any work of its own.

## G1 · `check` runs seven independent steps serially, six of them as child processes

**Step timings Measured; structure confirmed by the verifier with corrections, applied here.**
`src/scripts/check-all.ts` calls `execSync` for `tsc` and for three `vite-node` scripts, then
validates standards in its own process, then calls `execSync` twice more. Three of the
processes load the complete catalog (steps 2, 5 and 7). `check:labels` imports only the 32
specs whose implementation references ontology labels. The steps do not depend on each other.

The catalogs are already memoised per process, and `validateSpecs()` and
`inspectLabelDependencies()` are already library functions. The remaining blockers are small:
`validate-docs.ts`, `report-splits.ts` and `check-labels.ts` each run `main` when imported and
call `process.exit`, so each needs a split into an exported function and a thin command.

- **Proposal:** start `tsc` as a child process and run the other steps in the orchestrator's
  own process while it works, sharing one catalog. Buffer each step's output and print it in
  the fixed order, followed by a summary that names the failed steps.
- **Gain:** measured today are 72 s warm and about 90 s without a type-check cache, which is
  what CI pays. Directly evidenced savings are the five `vite-node` start-ups, 11–13 s, and
  the type check running beside the other steps, up to 24 s on a cold cache. Two of the three
  catalog loads would also go. Together that points to about 40–45 s, warm or cold. This
  figure is an estimate.
- **Kind:** non-intrusive. **Effort:** S–M.

`check-affected.ts` repeats the step-to-command table with a different spawn idiom and also
runs its checks serially. One shared step table would serve both.

## G2 · Every script start pays for plugins it does not use

**Measured.** `vite.config.js` loads the React plugin, the Tailwind plugin and the local
explorer middleware, and imports two `src/lib` modules. `vite-node` evaluates all of that for
every CLI script. With a config that sets only `root` and `cacheDir`, start-up falls from 2.0 s
to 0.4 s and the first import of `generation.ts` from about 2 s to 0.6 s.

- **Proposal:** add a minimal `vite.node.config.js` and pass it to `vite-node` with `-c` in the
  `package.json` scripts. Keep the full config for the dev server, the build and Vitest.
- **Gain, measured on nine read-only commands:** 18.6 s over the nine, with identical output
  and exit codes under both configs. Each of the six light commands (`check:docs`,
  `check:labels`, `report:splits`, `check:affected -- --plan-only`, `show:imp-todos`,
  `show:ont-todos`) went from 3.0–4.0 s to 0.4–1.4 s. The three catalog-heavy commands saved
  0.6–1.3 s each. `check` and `check:affected` pay the start-up once per child process.
- **No script needs a plugin, checked statically.** The import closure of all 37 scripts
  together with every `spec.ts` and `generator.ts` is 1,082 files. It contains no `.tsx` file,
  no style or asset import and no `?raw` or `?url` import. The only `import.meta` use is
  `import.meta.url`, which needs no plugin. Imports with computed paths were covered by adding
  the module files as roots.
- **Kind:** non-intrusive. **Effort:** S.

## G3 · Plain `node` would be faster still, and is two rules away

**Measured.** `node src/scripts/validate-docs.ts` runs in 0.6 s. The other scripts fail under
plain `node` for two reasons only: five constructor parameter properties in `src/lib`, and
type-only imports written without `import type`. Node cannot run `.tsx` files, but the static
closure check in G2 found none behind any script, so that limit does not apply here. The
upstream status of `vite-node` adds a second reason to go this way; see
[07](07-external-tools.md).

- **Proposal, optional and after G2:** enable `verbatimModuleSyntax` and `erasableSyntaxOnly`
  in `tsconfig.json`, apply the automatic import fix, and rewrite the five constructors. The
  `import type` rule is also what [08](08-intrusive-options.md) I1 needs.
- **Kind:** non-intrusive but touches many files mechanically. **Effort:** M.

## G4 · Six spec modules account for four of five seconds of spec import

**Confirmed by the verifier; measured by the reviewer with a transpile hook.** Loading
the generator model catalog takes 5.8 s, the view catalog 1.1 s. Importing the 187 generator
specs takes 5.0 s in total, of which six modules take 4.0 s. The median spec imports in 3 ms.

| Spec module | Import time |
| --- | --- |
| `arithmetic-estimation` | 3.1 s |
| `multi-digit-division` | 0.46 s |
| `coordinate-points` | 0.14 s |
| `standard-algorithm-division` | 0.14 s |

`arithmetic-estimation/spec.ts` (lines 16–22) builds a feasibility table at module scope by
testing every canonical profile against every operation, zero choice and digit width. The
canonical-range rollout introduced it.

- **Proposal:** compute such tables lazily behind a memoised function. Add a harness rule and a
  cheap gate: a `spec.ts` that takes longer than, say, 50 ms to import fails the check.
- **Gain:** about 3.5 s for every command and every test file that loads the catalog.
- **Note:** the edit changes that module's source bytes, so its pairs re-render once with
  identical pixels.
- **Kind:** non-intrusive. **Effort:** S.

**Implemented in PR #8 (item #9).** The estimator uses a small admission table checked
against its exact domain for every supported
range, operation, zero choice, and width. Both division specs and algebra expressions defer
finite-domain enumeration to first use. Coordinate points reuse classifications for repeated
quantity sets. Place-value arithmetic already builds its domain lazily, and its measured startup
time is mostly transformation.

A read-only replay with a TypeScript transpile hook imported all 187 generator specs in 1.37 s
versus 4.99 s before the changes. The first CCSS match took 3.74 s versus 3.29 s before, for a
combined saving of 3.17 s. All exported schema metadata and the 2,201 tuples and semantic plan
hashes from the 1,595 raw targets matched the baseline. The regression tests assert domain
equivalence without imposing a timing threshold.

## G5 · Single-sample commands load the whole generator catalog

**Partly confirmed by the verifier; smaller than first reported.** `loadGeneratorCatalog`
imports and constructs all 187 generator classes. `validate-standards-spec.ts` (57–60) and
`check-all.ts` (75) need none of them, and `test-target.ts`, `test-sample.ts` and
`generateSampleByKey` (`generation.ts` 338) need one. Seven other entry points already use the
spec-only model catalog.

The corrections:

- The cost is about 0.24 s of execution, not the 1 s first reported; most of that figure was
  the benchmark's own transpile time. The saving under `vite-node` is not established.
- `show:matching` probes nearly every matched generator by design, so it gains nothing.
- A lazy accessor would turn synchronous access into asynchronous access in 19 test files and
  about 23 call sites, and `validateStandardContracts` would need a new signature. That is
  effort M for a small gain.

- **Proposal:** leave the catalog as it is. For the single-sample commands, use the existing
  `entryFiles` selection, which loads one module and also skips the other 186 spec imports.
  This was not verified end to end.
- **Kind:** non-intrusive. **Effort:** S. Low priority.

## G6 · A third of a full match recomputes hashes with few distinct inputs

**Confirmed by the verifier; measured by the reviewer.** `matchPlanInputHash` (`matching.ts` 98 and 586–591)
runs for every candidate triple and recomputes the policy, target, generator and view
capability hashes without memoisation. A full CCSS match makes 2,549 such calls at 0.43 ms
each: about 1.1 s of 3.3 s. There are only 187 + 342 + 1,547 distinct inputs. Restoring a
persisted tuple on every `--affected` run pays the same price.

- **Proposal:** memoise the capability hashes per module and per target for the duration of a
  match. Hash values do not change: the plan still carries the complete matching input
  identity that `DOCS.md` requires, and only the moment of computation moves.
- **Kind:** non-intrusive. **Effort:** S.

**Cleanup implementation.** Matching and plan restoration reuse hashes within a catalog
operation. For the 2,549 CCSS candidate checks, a full match computed 186 generator hashes,
339 view hashes and 1,547 target hashes. The change preserved the 2,024 ordered match plans
and all 372 compatible pairs in the registry and memoization comparison.

## G7 · `check:affected` maps paths with patterns that have drifted

**Confirmed by the verifier.** `src/lib/development-plan.ts` classifies changed paths with regular expressions.
The pattern that marks matching-relevant `src/lib` files is a hand-maintained allow-list. Of
the 69 harness files that standards validation actually imports, 44 are not on it, including
the whole label-dependency policy, `compatibility.ts` and `final-annotations.ts`. A change to
one of them schedules only the type check and related unit tests. Neither file was touched
during the rollout that added those dependencies.

Some paths schedule nothing at all: `vite.config.js`, `.github/**`, `checklist.md`,
`view.html` and style sheets, although gates enforce rules on some of them. The dependency
graph's planner does the opposite for an unknown file and falls back to the complete path.

- **Proposal:** derive the mapping from import closures with the existing `ModelSourceIndex`,
  or at least add a test asserting that every file in a gate's import closure maps to that
  gate. Give unknown paths a conservative default.
- **Kind:** non-intrusive. **Effort:** S–M.

**Partially addressed in PR #8.** Both Vite configs now have explicit routes.
`vite.config.js`, `package.json` and `package-lock.json` schedule the full isolated test
suite. The planner also selects tests that name an input by path, including the manifest
golden, and runs Vitest with snapshot updates disabled. Deriving gate routes from import
closures remains part of item #19.

## G8 · Three gates are not wired where they can fire

**Confirmed by the verifier.**

- Steps 6 and 7 of `check` (split integrity and the strict annotation audit) run only when a
  generated dataset exists. A CI runner has none, and the release workflow runs the quality
  gates before it generates. The annotation audit is still enforced during release by merge
  and validation. Split integrity is not: `report-splits.ts` has no other caller, while
  `DOCS.md` says nothing else asserts those properties.
- `check:label-dependency-review` appears only in `package.json`.
- Generator coverage thresholds run only through `test:coverage`, which no workflow calls.

- **Proposal:** run `report:splits` in the release job after generation, and add the review
  check to `check`.
- **Kind:** non-intrusive. **Effort:** S.

**Pending.** PR #8 refreshed the label policy page for the new lens policy hash. Release
split reporting, automatic policy-page validation and CI generator coverage wiring
remain open.

## G9 · Diagnostics come in five shapes, and one rule ID is wrong

**Checked in part; confirmed by the verifier with corrections, applied here.**

- `src/lib/implementation-contracts.ts` (line 156) reports unseeded `Math.random`, `crypto`
  and `Date.now` as IMPL-4. That ID is the module file inventory rule. The entropy rule is
  IMPL-V6. (Checked.) The fix is more than a rename: a test and a union type pin the current
  ID, and the check also fires for generators, for which the rule documents define no entropy
  rule. That needs a rule decision. The docs gate validates rule IDs cited in Markdown and
  never those cited in code.
- Gate failures are printed in at least five formats, some without a file or a structured
  code. Two commands already emit JSON of their own (`audit:label-dependencies` writes
  `audit.json`, `check:affected` prints its plan), but the static gates share no diagnostic
  format. Every failure exits with code 1.
- `check` ends with "ALL CHECKS FAILED" and does not say which steps failed.
- `check-labels.ts` (75–78) logs a failed spec import and continues with exit code 0.
  (Checked.) It also derives the schema export name by hand, so a wrong name yields zero
  labels without a message.

- **Proposal:** one diagnostic record (code, rule, file, line, message, hint), one printer and
  a `--json` switch on the gates. Extend the docs gate to rule IDs in code. Fix the mislabel
  and the swallowed error now.
- **Decided on 2026-12-03:** one shared entropy rule covers generators and views. The rule
  text moves or is generalised in `docs/`, and the scanner, its test and the union type cite
  the shared ID.
- **Kind:** non-intrusive. **Effort:** S for the two fixes, M for the shared format.

**Partially addressed in PR #8.** `check` now names failed steps, and the docs subprocess
replays warnings in their original order. Shared diagnostics, strict handling of failed
spec imports by the label audit, and the shared entropy rule in item #18 remain open.

## G10 · Two review-only rules look mechanically checkable

**Partly confirmed by the verifier.** Of 64 defined rule IDs, 26 are cited by harness code.
Two cheap candidates:

- IMPL-V2: 136 of 343 `view.tsx` files contain no direct call to `validateProblemData`. Some
  call it through a helper, which a closure-aware check could follow, as the generator-side
  check already does. How many of the 136 remain after following helpers was not measured.
- IMPL-G5: 47 of 187 generator modules have no test of the empty-config failure in either
  usual form.

## G11 · CI: the test suite is 80% of the validation job

**Measured** from the logs of the two most recent `Validate Main` runs (2026-12-02), and
**Checked** in `validate.yml` and the quality-gates action: one job runs `build`, `test:all`
and `check` in sequence, without a matrix or shards.

| Step | Run 1 | Run 2 |
| --- | --- | --- |
| `build` | 3 s | 3 s |
| `test:all` (1,118 and 1,114 files) | 470 s | 393 s |
| `check` | 67 s | 60 s |
| Coverage projection and its validation | 27 s | 24 s |
| Whole `validate` job | 9 min 42 s | 8 min 15 s |
| Deploy job that follows | 71 s | 72 s |

- Inside `test:all`, Vitest reports 515 s of import time against 686 s of test time, summed
  over workers. Import is 43% of worker time on the CI runner, so the isolation cost measured
  locally ([03](03-test-performance.md) T2) weighs at least as much there.
- Inside `check`, the type check takes 33 s because CI has no incremental cache. The spec
  audit and standards validation take 14 s each. Steps 6 and 7 print their headings in the
  same millisecond and do nothing, which is G8 seen in the log.
- The same job took 3–4 minutes in September, about 6 minutes on 2026-10-23 just before the
  review baseline, and 8–11 minutes now.
- For comparison, the release run of 2026-12-01 took 24 minutes, of which canonical generation
  took 16 min 46 s and the quality gates 5 min 23 s.

Options, by size of effect:

| Option | Estimated saving per validation run |
| --- | --- |
| Run the unit tier without isolation on CI too, once the fast loop has proven it | up to a third of `test:all`, about 2–2.5 min |
| Shard `test:all` over two matrix jobs (job setup costs about 12 s) | about 3–3.5 min |
| Run `check` as a job parallel to the tests | about 1 min |
| Cache the TypeScript build info between runs | up to 28 s |

Validation and deployment each reconstruct coverage for the same commit, about 25 s per run.
`DOCS.md` documents this as deliberate, so it stays.

## Strength

The source scanners already use the TypeScript syntax tree, so a general lint tool would not
replace them. See [07](07-external-tools.md) for where one could still help.
