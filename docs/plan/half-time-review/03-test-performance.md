# 03 · Test execution performance

Every number here was measured on the review machine (Windows 11, 16 logical CPUs, Node 24.19,
Vitest 4.1.10) on 2026-12-02/03. They are single runs, so read them as ±10%. The raw per-file
reports and the small scripts that produced the tables are under `temp/review-half-time/`
(ignored by Git).

## T1–T4 implementation

Implemented on `feat/review-fixes` on 2026-12-03. The measurements and findings below
describe the original review baseline. The updated unit command selects two projects:
shared modules with a per-file seed reset, and an isolated project for the 15 files with
explicit module-mocking calls. Both integration extensions are excluded. The four catalog
tests from T4 now use `.it.test.ts`, and related checks select them from either tier.

The estimation proof is split by operation, preserving all 91 cases, 84 construction contexts,
47 canonical cells, 3,917,540 pair paths and 54,844,793 proposal paths. Each operation checks
its own measured inventory; no proof state crosses test files. The rounding direct-range
test still asserts exactly two random calls and passes with the module mocks isolated;
no cache change was needed. Two missing spy/global cleanup hooks were added.

On the same machine, a fresh baseline took **131.2 s** for 10,239 tests. The new unit loop
took **65.0 s** for 9,403 tests; the removed cases remain in integration and the complete gate.
The longest estimation file fell from **70.6 s to 20.0 s**. Discovery found 1,035 unit files
and 88 integration files, covering all 1,123 files without overlap. Full and coverage runs
retain per-file isolation. Shuffled unit runs with file-order seeds 42 and 20261203 also
passed all 9,403 tests, taking 61.0 s and 59.9 s. These timings are individual runs, not a
statistical benchmark.
The complete isolated coverage gate passed all 10,594 tests; generator coverage was 98.82%
statements, 97.25% branches and 100% functions. Its first run hit the existing T6 documentation
fixture cleanup failure, and the unchanged retry passed. The owner requested that cleanup
issue as the next follow-up.
The cleanup branch implements the separate proof tier in ranked suggestion #14.
The [test procedure](../../content-authoring.md#tests) describes its scope and migration sunset rule.

## Where the time goes today

`npm run test` runs 1,075 files and 10,206 tests in **117 s** wall-clock. Vitest's own breakdown,
summed over all workers:

| Phase | Summed time |
| --- | --- |
| Importing modules | 647 s |
| Running tests | 787 s |
| Transforming sources | 66 s |

Two things stand out. Importing costs almost as much as testing, and test time is concentrated
in very few files:

| Slice | Files | Summed test time |
| --- | --- | --- |
| Generator proof-style tests (`domain`, `range`, `canonical` in the file name) | 100 | 227 s |
| Other generator tests | 475 | 240 s |
| `src/lib` | 107 | 183 s (the ten slowest files account for 162 s) |
| Views | 390 | 90 s |

Half of all test time sits in 25 files, 80% in 131. Only 24 files take more than 5 s. The
slowest single file takes 66 s, and because Vitest parallelises across files but not within
one, that file is a hard lower bound on wall-clock no matter how many cores are available.

| Slowest files | Time | Tests |
| --- | --- | --- |
| `src/generators/arithmetic/arithmetic-estimation/canonical-domain.test.ts` | 66 s | 91 |
| `src/lib/payload-family-contracts.test.ts` | 43 s | 34 |
| `src/lib/spec-ownership-command.test.ts` | 34 s | 7 |
| `src/lib/label-dependencies.test.ts` | 23 s | 269 |
| `src/lib/label-dependency-inspection.test.ts` | 22 s | 30 |
| `src/generators/currency/currency-arithmetic/spec.test.ts` | 16 s | 22 |
| `src/lib/schema-choices.catalog.test.ts` | 15 s | 8 |

## Experiments

| Configuration | Wall-clock | Summed import | Outcome |
| --- | --- | --- | --- |
| `npm run test` as shipped | 117 s | 647 s | all pass |
| The same with `--no-isolate` | 81 s | 252 s | 3 files fail (13 tests) |
| `--no-isolate`, also excluding the 41 `*.it.test.tsx` files and the three slowest files | 69 s | 282 s | 1 timeout |
| Vitest `experimental.fsModuleCache`, cold then warm | no difference | no difference | rejected |

The last three rows ran while other review work used the machine, so their absolute numbers are
pessimistic. The module-cache rows were compared only with each other. T2 contains a clean
repeat of the first two rows.

## Findings

All findings in this file are **non-intrusive**: they change test configuration, file names or
test fixtures, and touch no sample identity, graph, store or CLI contract.

### T1 · Forty-one integration test files run in the fast loop

The fast loop is defined as `vitest --run --pool=threads --exclude "**/*.it.test.ts"`
([package.json](../../../package.json)). That glob does not match `*.it.test.tsx`. The
repository has 43 `*.it.test.ts` files and 41 `*.it.test.tsx` files; all 41 of the latter ran in
the unit baseline: 777 tests and 86 s of summed test time. `test:integration` filters on the
substring `.it.test.ts`, which also matches `.tsx`, so these files run in both tiers.

- **Proposal:** exclude `**/*.it.test.{ts,tsx}`. Better, move the tier definition out of the CLI
  flags into the `test` block of [vite.config.js](../../../vite.config.js), so one place defines
  what "unit" and "integration" mean.
- **Gain:** 777 tests and 86 s of summed time leave the fast loop. **Effort:** S. **Confidence:** high.

### T2 · Per-file isolation costs about 400 s of summed import time

Each test file gets a fresh module graph, so each one re-evaluates its whole import closure.
In the first measurement, summed import time dropped from 647 s to 252 s without isolation.

A repeat on an idle machine on 2026-12-03 gave a larger saving and a wider set of failures
than the first run:

| Run | Wall-clock | Failed files |
| --- | --- | --- |
| Isolated, as shipped | 127 s | 0 |
| `--no-isolate`, first | 62 s | 4 |
| `--no-isolate`, second | 61 s | 4, all different from the first run |
| `--no-isolate --sequence.shuffle.files` | 78 s | 1 |

Eight distinct files failed across the three runs. Which ones fail depends on how files land
on workers, so a single run understates the set. The failures fall into four classes:

| Class | Files observed | Remedy |
| --- | --- | --- |
| `vi.mock` has no effect on a module that is already cached, and a mocked module stays cached for later files | `dataset-store.test.ts`, `rectangle-area-profiles.test.ts`, `proposal-domain.test.ts`, `measure-unit-scale-relation/view.test.tsx`; `sample-replay.test.ts` uses no mock and is probably a victim of one, which was not traced | an isolated project for the 15 files that use `vi.mock` |
| Reliance on the implicit start seed (`let seed = 42` at module scope in [random.ts](../../../src/lib/random.ts)) | `arithmetic-equation-presentation.test.ts` | reset the seed per file in a setup file |
| A module-level cache changes how often `random` is called | `arithmetic-word-problems-rounding/direct-range.test.tsx` | clear the cache per file, or stop asserting the call count |
| Windows temp-directory race, unrelated to isolation | `docs-discovery.test.ts` | see T6 |

- **Proposal:** define two Vitest projects. The default project runs with `isolate: false` and
  a `setupFiles` hook that resets the seed once per test file. Do not reset before each test:
  some files rely on a continuing random stream across their tests. A small isolated project
  holds the files that use `vi.mock`. Keep the complete CI gate (`test:all`) isolated at first,
  so CI remains the safety net against order dependence while the fast loop gets the speed.
  Add a shuffled run of the non-isolated project as a probe; it finds order effects that a
  fixed order hides.
- **What the Vitest 4 documentation confirms:** the key is `test.projects`, an inline project
  needs `extends: true` to inherit the root config, `isolate` and `pool` can differ per
  project, and setup files run before each test file even without isolation
  ([07](07-external-tools.md)).
- **Gain:** about half the wall-clock on 16 threads, 127 s to 61–62 s. The first measurement
  showed 30% because other work was using the machine. The saving is CPU time, so it should
  carry over to a CI runner, where import is 43% of worker time
  ([04](04-gates-and-cli.md) G11).
- **Risk:** order dependence between files in one worker is real and varies from run to run.
  The first two remedies cover five of the eight observed files for certain and probably a
  sixth. Module-level state exists widely: 334 view modules keep a module-level React root, some generator domain modules cache
  at module scope, 103 test files stub globals and 156 install spies. Cleanup discipline is
  good (102 files unstub, 157 restore), but without isolation a missed cleanup leaks into the
  next file.
- **Effort:** M. **Confidence:** high for the saving, medium for the completeness of the
  failure classes.

### T3 · Three monolithic files set the wall-clock floor

After T2, wall-clock is bounded by the longest file. `canonical-domain.test.ts` alone takes 66 s
for 91 tests. The history already contains this fix for other modules ("partition exhaustive
range proofs without reducing coverage", "split remaining composite range checks by context").

- **Proposal:** split `canonical-domain.test.ts` by operation context into several files, and
  apply the same to any file that later exceeds about 20 s. A simple guard keeps the property:
  a check over the Vitest JSON report that fails when one file exceeds a budget.
- **Gain:** the floor drops from 66 s to the next-longest file. **Effort:** S. **Confidence:** high.

### T4 · Integration-shaped tests sit in the unit tier of `src/lib`

Ten files account for 162 s of the 183 s spent in `src/lib`. Several are integration tests by
the [test tier definition](../../content-authoring.md#tests) ("tests that traverse complete catalogs, load real
standard modules, or exercise end-to-end module matching"):

| File | Time | Why it is integration-shaped |
| --- | --- | --- |
| `payload-family-contracts.test.ts` | 43 s | compares indexed and direct matching for all CCSS targets |
| `spec-ownership-command.test.ts` | 34 s | starts the public `vite-node` entry point as a child process |
| `schema-choices.catalog.test.ts` | 15 s | normalises every catalog schema |
| `model-catalog.test.ts` | 10 s | loads the full generator catalog |

- **Proposal:** rename these to `*.it.test.ts`. They keep running in `test:all`, in CI and in
  `check:affected` when related files change.
- **Gain:** about 100 s of summed time leaves the fast loop. **Effort:** S. **Confidence:** high.
- **Added after verification:** `payload-family-contracts.test.ts` can also be made cheap
  where it is. Most of its 43 s is a digest per probed triple, not the scan itself; see
  [01](01-harness-structure.md) S5.

### T5 · A proof tier would take a further 29% out of the fast loop

One hundred generator test files with `domain`, `range` or `canonical` in their name account for
227 s, 29% of all test time. They are exhaustive proofs: deterministic functions of their own
module's sources. They are valuable, and they do not need to run when an unrelated file changes.
`check:affected` already selects tests through Vitest's related-file graph.

- **Proposal:** give exhaustive proofs their own suffix, for example `*.proof.test.ts`, excluded
  from `npm run test`, always included in `test:all`, and selected by `check:affected` when a
  related file changed. Document the convention next to the [existing test tiers](../../content-authoring.md#tests).
- **Gain:** together with T1 to T4, the fast loop should land well under a minute. This is an
  estimate from the measured shares, not a measured run.
- **Decided on 2026-12-03:** the owner adopts the proof tier. This extends an established
  procedure. After it, `npm run test` no longer proves a generator's whole domain, so an agent
  finishing generator work must run `check:affected` or `test:all`. That expectation has to be
  written into the generator skills as part of the change.
- **Effort:** M, mostly renames. **Confidence:** medium.

### T6 · Two tests fail under CPU load

- `src/lib/docs-discovery.test.ts` failed in three of five loaded runs with `EPERM` while
  removing a fixture directory under `temp/docs-discovery-fixtures/`. The test already retries
  the removal five times.
- `src/lib/coverage-observation.test.ts` hit the default 5 s test timeout once. It runs real Git
  commands in a fixture repository.

Both start child processes. A red run that is not caused by the change costs an agent a full
re-run and often a wrong diagnosis.

- **Proposal:** create these fixtures under the operating system's temp directory instead of
  the repository's `temp/`, give process-spawning tests an explicit longer timeout, and place
  them in the integration tier.
- **Effort:** S. **Confidence:** medium; the failures were observed, the root cause of the
  `EPERM` was not isolated.

**Documentation cleanup follow-up, implemented 2026-12-03:** a child holding a fixture as
its working directory reproduced the same Windows `EPERM`: synchronous removal failed
immediately despite the configured retries, while awaited removal succeeded after release.
[Node 24.19.0's synchronous implementation](https://github.com/nodejs/node/blob/v24.19.0/src/node_file.cc#L1566-L1627)
omits permission-denied errors from its retry set and truncates these Windows retry delays
to zero. Fixture teardown now awaits `fs.promises.rm` with the same bounded retries and
path-containment check. A Windows test holds a real directory lock until teardown yields.
Fixtures remain under the repository's ignored `temp/`, following `AGENTS.md`.

The documentation command also used `process.exit(1)`, bypassing vite-node's server shutdown.
It now sets the exit code and returns; all three command scenarios assert that Vite's close
hook runs, while preserving exit codes and diagnostics. Both failure scenarios failed that
new assertion before the fix. This establishes a lifecycle bug, but does not identify the
owner of every historical Windows lock. Final verification passed all 10,595 isolated tests
with generator coverage and all 9,404 unit tests in 59.9 s. The separate coverage-observation
timeout remains unchanged.

### T7 · The ontology package costs 180 ms per fresh module graph

Importing the main entry of `edugraph-ts` takes about 180 ms on an idle machine, against 6 ms
for `edugraph-ts/core`. The main entry re-exports `Relations.js`, which requires the 6.1 MB
`BundledSnapshot.js`. 1,187 source files import the main entry, almost always for the `Area`,
`Scope` and `Ability` enums alone. Under per-file isolation this cost is paid once per test
file, and once per CLI process.

- **Proposal:** in the ontology repository, publish an enums-only entry point, or load the
  snapshot lazily on first traversal. Nothing has to change here until that exists; a later
  import-path codemod is mechanical.
- **Gain:** up to about 150 ms per isolated test file and per CLI start. The gain shrinks to
  once per worker if T2 is adopted, so T2 is the cheaper first step.
- **Effort:** S upstream. **Confidence:** medium; the idle import cost was measured, the share
  under load was not separated from other import work.

### T8 · `test:coverage` runs the whole suite to measure one file kind

`test:coverage` runs the complete suite under V8 coverage and then checks generator coverage.
The coverage configuration includes only `generators/**/generator.ts`. `AGENTS.md` names this
command as the way to verify coverage for all `lib` code, which it does not measure. CI's
quality gates run `test:all` and `check`, not the coverage command.

- **Proposal:** either restrict the coverage run to generator tests, or widen `coverage.include`
  to `lib/**` so the command does what `AGENTS.md` says. Correct the sentence in `AGENTS.md`
  whichever way is chosen.
- **Effort:** S. **Confidence:** high for the mismatch.

## Considered and rejected

- **Vitest `experimental.fsModuleCache`.** A warm cache cut summed transform time by more than
  half and changed wall-clock by nothing. Module evaluation is the cost, not transformation.
- **Changing the worker pool.** The suite already uses `--pool=threads`; nothing measured
  suggests the pool is the bottleneck.
