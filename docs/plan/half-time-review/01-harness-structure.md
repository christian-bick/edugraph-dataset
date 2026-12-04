# 01 · Structure and coherence of the core harness

Evidence levels are defined in the [index](README.md). Line numbers refer to the tree at commit
`4fb400b2`. The findings describe that review baseline. Progress notes refer to
[PR #8](https://github.com/christian-bick/edugraph-dataset/pull/8).

## S1 · The harness imports one generator's identity rule

**Checked, and confirmed by two verifiers with the corrections below.**
`src/lib/generation.ts` (line 1) and `src/lib/dataset-manifest.ts` (line 1) import
`src/generators/statistics/measurement-line-plot-identity.ts`. These are the only two imports
from `src/generators` into non-test `src/lib` code. The two call sites select the rule by
different discriminators: the payload field `data.kind === 'beaker-liquid-line-plot'` in
`generation.ts`, and `problemType === 'MeasurementLinePlotFractionProblem'` in
`dataset-manifest.ts`.

The projection itself is a documented, deliberate decision (multiset identity for
indistinguishable observations), and `DOCS.md` assigns it to the owning payload contract, that
is, to the problem type. The two discriminators exist because the fingerprint path sees only
the payload and the manifest path sees only the catalog entry. Only the mechanism is in
question: the next family that needs its own identity rule would add a second special case to
two shared files.

- **Proposal:** a small registry of identity projections keyed by problem type, with the
  projection and its version declared beside the owning payload contract. Both shared files
  look the rule up and no longer import a generator module.
- **Cost, corrected by the verifier:** if the declaration moves into a file inside the
  generator's source closure, that one family's pairs re-render once. Sample identity does not
  change as long as the projection and its version string stay the same.
- **Kind:** non-intrusive. **Effort:** S–M.

**Cleanup implementation.** A registry beside the payload types declares each family's projection,
discriminator and version together. The manifest and fingerprint paths use that registry.
The line-plot version and existing fixture fingerprints are unchanged. [Sample identity](../../harness/dataset-identity.md#sample-identity--determinism)

## S2 · Two 950-line scripts hold load-bearing logic without tests

**Confirmed by the verifier.** `src/scripts` contains no test file. `AGENTS.md` requires unit
tests for `lib` code, so logic that lives in a script escapes that rule.

- `generate-dataset.ts`: `main()` spans about 550 lines (435–985). It contains the planning
  decision tree, the eight-clause "trusted incremental baseline" predicate written out three
  times (lines 466–474 and 502–508, and again in `generate-dataset-container.ts` 47–54), and
  two near-identical graph-only publication blocks (774–804 and 806–869). The repeated
  predicate is harmless today, because the second copy is guarded by the first. It is a
  maintenance risk, not a bug.
- `runModulePipeline` (347–433) implements the invariant "train never depends on validation"
  purely through the order of two calls. `renderSamples` (175–345) builds the stored row
  (266–290). Both are parameterised, but the file runs `main()` on import, so no test can
  load them.
- `validate-dataset.ts`: `main()` spans 213–765, with the cache-pruning safety rule (640–668)
  and the cached-versus-evaluate partition (671–728) inline.

- **Proposal:** move `runModulePipeline`, row construction, the baseline predicate and the
  publication step into `src/lib` as pure moves, and add the missing test that train output is
  independent of validation. The scripts keep argument parsing and wiring.
- **Kind:** non-intrusive. **Effort:** M.

**Progress in PR #8.** The run-wide generation renderer now lives in
`src/lib/dataset-render-pool.ts`, with tests for scheduling, diagnostics and worker recovery.
Validation's persisted graph and row-count handling moved to tested helpers in
`src/lib/dataset-manifest.ts`. Split orchestration, row construction and graph publication
still need the broader extraction proposed here.

## S3 · The debug renderer shares the pipeline's settle sequence but not its error gates

**Partly confirmed by the verifier; this text includes its corrections.** `src/lib/render.ts`
(43–71), used by `test:sample` and `test:target`, repeats about 25 lines of the sequence in
`generate-dataset.ts` (224–264): disable transitions, render, wait for fonts and images, wait
60 ms, screenshot. The pixel-affecting steps are identical in both copies, so determinism has
not diverged. What the debug renderer omits are the pipeline's failure checks: a failed
response, page errors and the `[data-view-error]` marker. A debug replay can therefore accept
an image that generation would reject.

The separate, minimal sequential renderer is deliberate and documented in the file, as are its
shorter timeout and its host-oriented error message.

- **Proposal:** extract the settle sequence and the error gates into one shared function in
  `src/lib`. Both callers keep their own pooling, timeouts and messages.
- **Kind:** non-intrusive. **Effort:** S.

**Progress in PR #8.** The canonical render sequence moved into the run-wide pool. Sharing
that sequence and its error gates with the debug renderer remains open.

## S4 · The store has a dead API, three row types and three hand-written locks

**Checked in part; partly confirmed by the verifier, with its corrections applied.**

- `beginDatasetTransaction` and its scope types in `src/lib/dataset-output.ts` are referenced
  only by that file and its own test. Production uses `beginDatasetStoreTransaction`.
  (Checked.) The verifier confirmed that the file is a leftover of the layer that preceded
  the store.
- One stored row has three type definitions: `DatasetRow`, `StoredDatasetRow` and
  `MetadataRow`. Its only producer is an object literal in the script.
- `src/lib/store-retention.ts` re-implements the store layout and manifest validation without
  importing `dataset-store.ts`: the literal `schema_version !== 1` appears three times, and the
  shard identity formula is written out again.
- Writer locks are open-coded three times (`dataset-store.ts` 399–406, `store-retention.ts`
  240–245, `local-explorer-snapshot.ts` 64–73). The lock file is empty: no process id, host or
  start time. Neither `generate-dataset.ts` nor `dataset-store.ts` installs a signal handler.
  (Checked for `dataset-store.ts`.) That a killed container leaves `writer.lock` behind is
  reasoning from the code and was not reproduced. No stale lock exists today.

Two documented decisions constrain the proposal. `DOCS.md` states that the tooling must not
guess whether a lock is stale. History chapter 013 makes retention validate the store
strictly and independently, so that part of the duplication is intended.

- **Proposal:** delete the dead API. Export one row type. Share the layout constants and the
  shard identity formula with retention while it keeps its own strict validation. Write owner
  details into the lock file so the error can name the holder: the container name or the host
  wrapper's process ID and a start time, since a process ID from inside the container means
  nothing on the host. Do not remove locks automatically.
- **Kind:** non-intrusive. **Effort:** S–M.

**Progress in PR #8.** Store and retention share the generation bundle version and
execution-log format as part of the schema 10 migration. The cleanup branch retired the legacy transaction API and unified the
generation writer's row type with the store's. The remaining proposed work covers row types
and locks.

## S5 · Two "direct" code paths serve tests only

**Checked in part; partly confirmed by the verifier. Its corrections changed both proposals.**

- **Direct matching.** `matchTarget` and `matchesTarget` (`src/lib/matching.ts` 122–139) have
  no production caller. (Checked.) They are not dead: 41 test files, mostly content contract
  tests, use them as a per-triple probe, so they stay exported.
  `payload-family-contracts.test.ts` compares this path with indexed matching over all CCSS
  targets and takes 43 s. The full real-data scan is intended. Its cost is not:
  `matchesTarget` synthesises a target ID with a SHA-256 digest and a sort on every call
  (575,484 digests in the sweep), and the 2,549 surviving candidates run the full planner a
  second time.
- **Direct schema resolution.** `extractConfig` in `src/lib/utils.ts` (186–316) is a second
  engine beside the planned path through `schema-choices.ts` and `planned-generation.ts`. It
  is called from about 180 test files and from no non-test content file. The fallback
  priority score exists twice with different formulas (`utils.ts` 255–263,
  `schema-choices.ts` 210–214). The rule documents treat direct resolution as a concept of its
  own and require restrictions to apply equally to both. The review found no case in which the
  two engines disagree, so the benefit of merging them is argued and not demonstrated.

- **Proposal for matching:** keep the scan and change only the test. Build its direct side
  from the pair's supported target labels or from the existing exhaustive diagnosis, without
  `matchesTarget`. No change to `matching.ts` is needed.
- **Proposal for resolution:** first add a differential test that compares direct and planned
  resolution per generator and matched target. Its result decides whether a rewrite of
  `extractConfig` is worth anything.
- **Kind:** non-intrusive. **Effort:** S each.

## S6 · Unknown command-line flags are silently ignored

**Checked, and confirmed by the verifier.** `src/lib/cli.ts` is 16 lines and exports one function. Scripts parse arguments in
three styles. `validate-dataset.ts` (244–246) matches by substring, with
`arg.includes('generator=')`. No script rejects an unknown flag. In `generate-dataset.ts` (459)
the complete-dataset path is selected when none of `--generator`, `--view` or `--affected` is
recognised, so a misspelt `--affected` silently requests a full generation.

For an agent this is the most dangerous property in the harness: a typo changes the scope of an
expensive operation without any message.

- **Proposal:** one strict parser in `cli.ts` that takes the allowed flags per script and
  rejects everything else, with the usage line in the error.
- **Kind:** non-intrusive; existing flags keep their meaning. **Effort:** S.

**Implemented in PR #8 (item #2).** Repository scripts declare their options through the
shared parser and reject unknown options, positional arguments and malformed or duplicate
values. The generation wrapper validates arguments before starting Docker. Use npm's
`--` separator to pass options to a script.

## S7 · Correctness risks found in passing

- **Restriction labels are missing from the ontology dependency edges. Checked, and confirmed
  by the verifier.** The gap is in invalidation only: output goes stale if the ontology record
  of such a label changes and nothing else triggers the capability.
  `LabelChoiceRestriction` was added during the rollout and is consumed in `schema-choices.ts`.
  `schemaOntologyLabels` in `matching.ts` (514–533) enumerates alternatives, equivalence groups,
  defaults, predicates and context labels, but not restrictions; the word does not occur in
  that file. Five content specs declare restrictions. A change to the ontology record of such
  a label would not invalidate the capability that depends on it. The fix adds edges, which
  changes capability hashes, so schedule it with a planned rebuild
  ([08](08-intrusive-options.md)).
- **A published hash depends on locale-sensitive ordering. Checked, and confirmed by the
  verifier.** `src/lib/label-lenses.ts`
  (line 48) sorts authored assertions with `localeCompare` inside the value that becomes
  `lens_policy_hash` in the released `label-lenses.json`. The sibling evaluator hash uses a
  code-unit comparison. Replace it at the next release and confirm whether the hash changes.
- **The type-parser cache is not keyed by project root. Partly confirmed; low priority.**
  `src/lib/type-parser.ts` (19–21) keeps process-wide singletons and always reads the
  repository's `problems.ts`, even when a caller passes a different source root. All
  production callers pass the running checkout, so only tests with temporary roots can hit
  this. No failure was observed.

**Progress in PR #8 (items #8 and #9).** Matching and SPEC-3 validation now use the same
schema label enumeration, including restrictions. In the current catalog, three of the
five restricted specs gain ontology dependencies. The lens policy hash uses code-unit
ordering, and the refreshed policy page records the new hash. The next dataset release
publishes it in `label-lenses.json`. See [I4](08-intrusive-options.md#i4--two-identity-corrections-to-schedule-with-the-same-rebuild)
for the measured impact. Alternate-root model catalogs now read membership from their
own `problems.ts` when available. That addresses the catalog path without a general
parser-cache redesign.

## S8 · Small utilities exist in several copies

**Confirmed by the verifier.** The ontology IRI prefix is written inline at eleven sites. A sorted-unique helper
named `ordered` exists five times, an error-message helper four times, `normalizePath` four
times. Hashing comes in three styles: a full SHA-256 over `JSON.stringify`, a 16-character
slice, and a key-sorted canonical JSON that only `generation.ts` has.

- **Proposal:** one identity module and one IRI helper, adopted file by file with unchanged
  algorithms so that no hash moves.
- **Kind:** non-intrusive. **Effort:** S per file. Low priority.

## Not recommended

- **Moving the label-dependency files into their own directory.** About 220 import sites would
  change, 129 of them in content tests, for a navigation benefit only.
- **Regrouping the flat `src/lib` directory.** The review gathered no evidence of clusters
  clean enough to justify the churn.
