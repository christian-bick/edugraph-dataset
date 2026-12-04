# 08 · The few larger changes that would pay for themselves

Evidence levels are defined in the [index](README.md). Everything else in this review is
incremental. The four items here each touch a contract: identity inputs, the manifest schema,
a published hash, or an established procedure. [PR #8](https://github.com/christian-bick/edugraph-dataset/pull/8)
implements I1, I2 and I4. Their canonical rebuild is pending. The cleanup branch implements I3.

## I1 · Stop type-file edits from re-rendering the dataset

**Evidence:** the mechanism is Checked, and the replay over all stored plans is Measured. Two
verifiers examined the safety of the change. They confirmed it for six of the seven type files
and refuted it for `problems.ts`. The finding is [05](05-delta-generation.md) D1.

The first version of this review proposed step B alone. That would have traded an avoidable
miss for a false cache hit. At the review baseline, the matcher read `problems.ts` as data and
the source closures captured that dependency through the file's bytes. Step A gives the data
its own identity.

**Decided on 2026-12-03:** the owner wants the full fix, and early. The work counter and the
golden graph snapshot ([05](05-delta-generation.md) D9) come now. Steps A and B follow in one
planned rebuild, before the rollout cleanup.

### Step A · Give problem-type membership an identity

- Add the accepted problem types of a view (the sorted result of
  `getAcceptedGeneratorProblemTypes`) to the view capability hash (`matching.ts` 563–573).
- Record the parsed projection of `problems.ts`, which is the `ViewTypeMap` plus the
  membership of every alias and union, as an observed input of its own.
  `coverage-observation.ts` (103–105, 116, 204) is the model for such an input.
- Add the same projection to the coverage digest (`coverage-identity.ts` 112–117). At the review
  baseline, that digest covered the type names and relied on the bytes of `problems.ts` in the closure.
- **Regression test:** widen one union in a fixture. The observation must not be clean, and
  the views that accept the union must rematch.

### Step B · Reduce the closures

- `ModelSourceIndex` classifies a file as runtime-inert when every top-level statement is an
  interface, a type alias, a type-only import or export, or a `declare` block. Enums, value
  exports and side-effect imports disqualify a file. Inert files leave the closure, and edges
  that are syntactically type-only are skipped.
- The index has five construction sites. Apply the reduced closure, behind a constructor
  option, only where it feeds rendering and matching: `model-catalog.ts` (71) and
  `dataset-manifest.ts` (454). The two audits keep the full closure. `coverage-identity.ts`
  (85) keeps it until step A has landed for coverage.

### Implementation in PR #8

- The dataset and coverage observations hash the parsed view-to-type map and named union
  membership. Each view capability includes its accepted generator types. Membership changes
  reach full catalog matching because they can create pairs absent from the previous graph.
  Generation records the `problems.ts` bytes that matching used, so an edit made during the
  run can reach the next plan.
- Matching, rendering, and coverage use the reduced closure. Source audits keep the full
  closure. Development observations watch omitted unmarked imports for runtime activation,
  including a previously observed import target returning after deletion. Development machinery
  checks also ignore type-only edits to inert import targets. [IMPL-V12](../../implementation-view.md#impl-v12--tailwind-class-names-appear-as-literals-in-runtime-code)
  requires Tailwind classes to appear as whole literals in runtime code.
- A read-only comparison across 187 generators and 342 views retained all 372 compatible pairs
  in the same order. Matching closures dropped from 4,366 to 2,563 file references and render
  closures from 9,895 to 6,716. All seven type files from D1 left both closures.
- The [canonical rollout](#one-rebuild-not-four) covers this change together with #9 and #22.

### What the verifiers established

- The rule is conservative and decidable per file, because `isolatedModules` is on. If a type
  file gains a constant or an enum, it stops being inert. An unmarked type import of a mixed
  file is followed as before: less effective, never wrong.
- Ten of the 1,730 non-test files under `src/` are inert by this rule, and seven of them are
  graph inputs. All 907 unmarked import edges into inert files disappear on transpilation.
  This was checked with `ts.transpileModule`, not with the project's own transpiler.
- No harness code reads the source text of the six files other than `problems.ts`.
- 1,212 of the 6,839 relative imports are already marked `import type`, and 1,199 unmarked
  edges are type-only in use. `verbatimModuleSyntax` ([07](07-external-tools.md)) would mark
  them.
- The type-only-edge clause reaches beyond the seven files. It also removes `schema.ts` from
  139 of its 1,058 closures, and eight helper files from some closures. In total 4,982 of
  14,184 code-closure edges go.

### Cost, gain and acceptance

- **Contract touched:** view capability hashes (step A), then source-dependency sets and the
  matching source hash of nearly every module (step B). Adoption costs one full render and one
  full rematch. The changes preserve sample keys, seeds, content fingerprints, the graph schema
  and the planner epoch. Image bytes and validation context still define VQA cache keys.
- **Gain:** type-file edits alone explain about 161,000 of the 217,837 images that the 183
  stored delta generations re-rendered. That is the upper bound; a legitimate membership
  change still propagates to the views it concerns. Step 1 of D1, the work counter, confirms
  the figure on future runs.
- **Acceptance:** the membership regression test and reduced-closure comparison pass. The
  canonical rollout will check shard reuse and VQA cache churn.
- **Effort:** M for each step.

### A smaller variant, and a larger one

- **Smaller:** step B with `problems.ts` exempt needs no step A and is safe today. It covers
  little: `problems.ts` was involved in 75 of the 79 runs. The four other runs re-rendered
  13,308 images, of which the other changes explain 886.
- **Larger, not assessed:** digest the type-erased output of a source file, not its bytes.
  Comment-only and type-only edits would then be invisible everywhere. It costs a transpile
  per file per observation and changes every source digest. Consider it only if I1 leaves
  many unnecessary rebuilds.

## I2 · Consolidate the generation manifest at the next schema bump

**Evidence:** confirmed by both verifier passes for the manifest size and `last_execution`;
partly confirmed for the entry-level hashes. The findings are [05](05-delta-generation.md) D3
and D7.

- **Change:** move the execution plan out of the manifest into a small sidecar log and store
  its node set once. Drop the entry-level `input_hash` and `content_hash`, keeping the header
  checks and a row-presence check in the VQA freshness gate. Write compact JSON; this last
  part needs no schema change and can happen now.
- **Prerequisite:** teach the graph half of the freshness gate to report removed pair nodes
  and pairs that lost all their rows. At the review baseline, the entry checks caught these cases.
- **Contract touched:** the manifest schema was 9 at the review baseline. Retention reads all
  195 stored generations, so the migration needs a reader for the old schema or prior cleanup.
- **Gain:** about 51 MB to about 33 MB per publication, and one comparison of pair inputs in
  the freshness gate instead of two.
- **Effort:** M.

### Schema 10 implementation

- The freshness gate reports removed pairs, selected render nodes that disappeared, and
  still-matched pairs with zero rows. Follow-ups also report orphan rows whether validation
  reuses or rebuilds the graph, and resolve deleted module filters via each module's own stored
  `spec.ts` edge. Scoped generation rejects removed render work outside its selection. Pair
  entries keep row counts and renderer identity. The graph owns generation inputs and fingerprints.
- New publications commit a compact manifest and a digest-bound execution log together.
  Routine snapshot reads check the log's presence and size. Diagnostic reads verify its digest.
  Retention reports damaged logs and uses verified manifests to decide which bundles and shards
  to keep. It still reads the previous flat generation format.
- An unfiltered generation can publish a replacement for a generation with a damaged log.
  Recovery requires publication. A clean `--affected` run or an unchanged `--rebuild-graph`
  can exit with the old log still in place.
- A read-only encoding of the current CCSS snapshot reduced 51.14 MB on disk to a 30.81 MB
  manifest and a 2.46 MB log, or 33.26 MB total. The previous projection in compact JSON
  takes 39.24 MB. The log round-tripped all 23,834 node IDs and 14,314 causes.
- The current CCSS generation still uses manifest schema 9. The planned canonical run will
  publish schema 10 across both splits.

## I3 · A separate tier for proof tests

**Evidence:** Measured. The findings are [03](03-test-performance.md) T5 and
[02](02-labelling-rollout.md) L2.

- **Change:** tests that prove a property over a whole catalog or a whole enumerated space
  (100 files, 227 s of summed time) get their own tier. It runs in CI and before a release, not
  in the inner loop. Retention proofs from finished migrations (871 tests, 146 s) get a sunset
  rule.
- **Contract touched:** what `npm run test` means. No code contract changes.
- **Gain:** together with the non-intrusive items T1 to T4, the inner loop falls well below a
  minute.
- **Decided on 2026-12-03:** the owner adopts both parts. Catalog-wide proofs move to the
  separate tier. Retention proofs are deleted after the first release that follows their
  migration.
- **Effort:** S–M.

**Cleanup implementation.** `npm run test:proof` runs the exhaustive tier on its own.
The unit, integration and proof tiers all run through `test:all` in CI and for tagged releases.
The [test procedure](../../content-authoring.md#tests) describes when to delete a migration
oracle and which current contracts its tests still need to cover.

## I4 · Two identity corrections to schedule with the same rebuild

**Evidence:** Checked. The findings are in [01](01-harness-structure.md) S7.

- Add restriction labels to the ontology dependency edges in `matching.ts`. Five specs declare
  restrictions. The change adds edges for the three specs whose restriction labels were absent
  from their other schema fields.
- Replace `localeCompare` in the lens policy hash with a code-unit comparison. Confirm whether
  the published `lens_policy_hash` changes; if it does, it changes with a release.

Both changes are implemented in PR #8.

In the current catalog, three of the five restricted specs gain ontology dependencies.
`measurement-data` and `measurement-extrema` gain `CommonDenominator`, `CommonNumerator` and
`UnlikeDenominators`. `measurement-line-plot-problems` gains `CommonDenominator`. SPEC-3 validation
and matching now enumerate restriction labels through the same helper. The edit to `schema.ts`
also changes source-byte capability identities wherever that file remains in the matching closure.

The pinned ontology 0.37.0 gives `lens_policy_hash` `ed0bf899a331793d5fc2fa1e5e6c5bb53b1c181fa15bec585c1dbfcd2330db5c`
with code-unit ordering, replacing `c0365efc1ac19049892b9b11cd327cd350b694c1b0fb509575c3d8b72f648913`.
The resolved membership matches the v0.37.0-02 artifact. The label-policy review page reflects
the new hash. The next release will publish it in the generated lens artifact.

## One rebuild, not four

One unfiltered canonical generation after review will adopt the new graph and manifest for
both splits. The run covers these changes:

- I1 (view capability hashes and source closures),
- I2 (manifest schema),
- I4 (capability hashes),
- [04](04-gates-and-cli.md) G4 (the source bytes of the slow spec modules),
- [05](05-delta-generation.md) D4 (render counters and page pooling).

The machinery guard in D2 and the golden graph in D9 are in place. The rollout will record the
full render counters and check shard reuse and VQA cache churn. A repeated full run with identical
inputs should write zero new shards. The [identity registry](01-harness-structure.md) S1 preserves the existing family version and sample fingerprints.

## Considered and not recommended

- **A database-backed store.** Parsing is not the bottleneck
  ([05](05-delta-generation.md)).
- **A generic build-graph tool.** See [07](07-external-tools.md).
- **Moving the label-dependency modules into their own directory, or regrouping `src/lib`.**
  See [01](01-harness-structure.md).
- **Splitting `src/types/problems.ts` by family.** Not assessed. A split would narrow the
  596 source-node dependencies but leave the membership data without an identity. I1 addresses
  both, and removes the main performance argument for a split.
