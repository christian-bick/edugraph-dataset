# 01 · Structure and coherence of the core harness

Evidence levels are defined in the [index](README.md). Line numbers refer to the tree at commit
`4fb400b2`.

## S1 · The harness imports one generator's identity rule

**Checked.** `src/lib/generation.ts` (line 1) and `src/lib/dataset-manifest.ts` (line 1) import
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

## S2 · Two 950-line scripts hold load-bearing logic without tests

**Reported.** `src/scripts` contains no test file. `AGENTS.md` requires unit tests for `lib`
code, so logic that lives in a script escapes that rule.

- `generate-dataset.ts`: `main()` spans about 550 lines (435–985). It contains the planning
  decision tree, the eight-clause "trusted incremental baseline" predicate written out three
  times (lines 466–474 and 502–508, and again in `generate-dataset-container.ts` 47–54), and
  two near-identical graph-only publication blocks (774–804 and 806–869).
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

## S3 · The debug renderer repeats the pipeline's render protocol with fewer checks

**Reported.** `src/lib/render.ts` (43–71), used by `test:sample` and `test:target`, repeats the
sequence in `generate-dataset.ts` (224–264): navigate, wait for the render hook, disable
transitions, render, wait for fonts and images, screenshot. It omits the pipeline's checks for
a failed response, page errors and the `[data-view-error]` marker. A debug replay can therefore
accept an image that generation would reject.

- **Proposal:** one shared `renderOne(page, payload)` in `src/lib`, used by both.
- **Kind:** non-intrusive. **Effort:** S.

## S4 · The store has a dead API, three row types and three hand-written locks

**Checked in part.**

- `beginDatasetTransaction` and its scope types in `src/lib/dataset-output.ts` are referenced
  only by that file and its own test. Production uses `beginDatasetStoreTransaction`.
  (Checked.)
- One stored row has three type definitions: `DatasetRow`, `StoredDatasetRow` and
  `MetadataRow`. Its only producer is an object literal in the script.
- `src/lib/store-retention.ts` re-implements the store layout and manifest validation without
  importing `dataset-store.ts`: the literal `schema_version !== 1` appears three times, and the
  shard identity formula is written out again.
- Writer locks are open-coded three times (`dataset-store.ts` 399–406, `store-retention.ts`
  240–245, `local-explorer-snapshot.ts` 64–73). The lock file is empty: no process id, host or
  start time. Neither `generate-dataset.ts` nor `dataset-store.ts` installs a signal handler,
  so a killed container leaves `writer.lock` behind and the next run fails with "Another
  dataset writer holds …". (Checked for `dataset-store.ts`.) No stale lock exists today.

`DOCS.md` states that the tooling must not guess whether a lock is stale. The proposal keeps
that rule.

- **Proposal:** delete the dead API. Export one row type and one layout module that retention
  imports. Write owner details into the lock file so the error can name the holder; do not
  remove locks automatically.
- **Kind:** non-intrusive. **Effort:** S–M.

## S5 · Two code paths exist mainly so that tests can compare them

**Checked in part.**

- `matchTarget` and `matchesTarget` (`src/lib/matching.ts` 122–139) have no production caller.
  (Checked.) They serve `payload-family-contracts.test.ts`, which compares this "direct" path
  with indexed matching over all CCSS targets and takes 43 s. Both paths end in the same
  `matchTargetCapabilities`, so the test can only detect a divergence in the posting-list
  prefilter.
- Schema resolution has two engines: the "direct" `extractConfig` in `src/lib/utils.ts`
  (186–316) and the "planned" path through `schema-choices.ts` and `planned-generation.ts`. In
  content, the direct engine is called from 173 test files and from no non-test file. The
  fallback priority score exists twice with different formulas (`utils.ts` 255–263,
  `schema-choices.ts` 210–214).

- **Proposal:** test the prefilter with a small property test on synthetic catalogs and move
  the full-catalog comparison to the integration tier. Make `extractConfig` a thin wrapper over
  the planned primitives, as its weighted-profile branch already is.
- **Risk:** tests that depend on the direct engine's tie-breaking will need new expectations.
- **Kind:** non-intrusive. **Effort:** M. This one needs the owner's judgement.

## S6 · Unknown command-line flags are silently ignored

**Checked.** `src/lib/cli.ts` is 16 lines and exports one function. Scripts parse arguments in
three styles. `validate-dataset.ts` (244–246) matches by substring, with
`arg.includes('generator=')`. No script rejects an unknown flag. In `generate-dataset.ts` (459)
the complete-dataset path is selected when none of `--generator`, `--view` or `--affected` is
recognised, so a misspelt `--affected` silently requests a full generation.

For an agent this is the most dangerous property in the harness: a typo changes the scope of an
expensive operation without any message.

- **Proposal:** one strict parser in `cli.ts` that takes the allowed flags per script and
  rejects everything else, with the usage line in the error.
- **Kind:** non-intrusive; existing flags keep their meaning. **Effort:** S.

## S7 · Correctness risks found in passing

- **Restriction labels are missing from the ontology dependency edges. Checked.**
  `LabelChoiceRestriction` was added during the rollout and is consumed in `schema-choices.ts`.
  `schemaOntologyLabels` in `matching.ts` (514–533) enumerates alternatives, equivalence groups,
  defaults, predicates and context labels, but not restrictions; the word does not occur in
  that file. Five content specs declare restrictions. A change to the ontology record of such
  a label would not invalidate the capability that depends on it. The fix adds edges, which
  changes capability hashes, so schedule it with a planned rebuild
  ([08](08-intrusive-options.md)).
- **A published hash depends on locale-sensitive ordering. Checked.** `src/lib/label-lenses.ts`
  (line 48) sorts authored assertions with `localeCompare` inside the value that becomes
  `lens_policy_hash` in the released `label-lenses.json`. The sibling evaluator hash uses a
  code-unit comparison. Replace it at the next release and confirm whether the hash changes.
- **The type-parser cache is not keyed by project root. Reported.** `src/lib/type-parser.ts`
  (19–21) keeps process-wide singletons and always reads the repository's `problems.ts`, even
  when a caller passes a different source root.

## S8 · Small utilities exist in several copies

**Reported.** The ontology IRI prefix is written inline at eleven sites. A sorted-unique helper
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
