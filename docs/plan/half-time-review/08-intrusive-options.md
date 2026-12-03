# 08 · The few larger changes that would pay for themselves

Evidence levels are defined in the [index](README.md). Everything else in this review is
incremental. The four items here each touch a contract: identity inputs, the manifest schema,
a published hash, or an established procedure. Three of them need an authoritative rebuild and
should share one.

## I1 · Keep type-only dependencies out of the render closure

**Evidence:** the walker is Checked; the replay of stored plans is confirmed by the verifier.
The finding is [05](05-delta-generation.md) D1.

- **Change:** `ModelSourceIndex` classifies a file as runtime-inert when every top-level
  statement is an interface, a type alias, a type-only import or export, or a `declare` block.
  Enums, value exports and side-effect imports disqualify a file. Inert files leave the
  closure, and edges that are syntactically type-only are skipped. Put this behind a
  constructor option, so that the audits that use the same index keep the full closure.
- **Why it is safe in principle:** the rule is syntactic and conservative, and
  `isolatedModules` is already on, so erasure is decidable per file. If a type file gains a
  constant or an enum, it stops being inert. An unmarked type import of a mixed file is
  followed as before: less effective, never wrong. 1,055 of the 6,182 relative imports are
  already marked `import type`; `verbatimModuleSyntax` ([07](07-external-tools.md)) would
  mark the rest.
- **What must stay:** matching depends on payload types. That dependency has to keep flowing
  through the extracted problem-type records, not through the source closure. Confirm this
  before the change. History chapter 001 ranks a false cache hit above an avoidable miss, and
  that is the guarantee at risk here.
- **Contract touched:** source-dependency sets and the matching source hash change for nearly
  every module. Adoption costs one full render and one full rematch. Sample keys, seeds,
  content fingerprints, the graph schema and the planner epoch do not change. Pixels are
  identical, so shards deduplicate, and VQA cache keys hold because they derive from image
  bytes and the validation context (`dataset-manifest.ts` 877–881).
- **Gain:** in the one stored run where a type file was the only wide root, 44 images instead
  of 4,884. Over the twelve stored runs with a type root, 17% fewer images, because eleven of
  them had other wide roots too. Step 1 of D1, the work counter, sizes the gain on future runs
  before this change is made.
- **Acceptance test:** the rebuild writes zero new shards, and a replay of the twelve
  historical plans yields the reduced sets.
- **Effort:** M.

A more general variant was not assessed: digest the type-erased output of a source file, not
its bytes. Comment-only and type-only edits would then be invisible everywhere. It costs a
transpile per file per observation and changes every source digest. Consider it only if I1
leaves many unnecessary rebuilds.

## I2 · Consolidate the generation manifest at the next schema bump

**Evidence:** confirmed by the verifier for the manifest size and `last_execution`; Reported
for the entry-level hashes. The findings are [05](05-delta-generation.md) D3 and D7.

- **Change:** move the execution plan out of the manifest into a small sidecar log and store
  its node set once. Remove the entry-level `input_hash` and `content_hash` comparison, so that
  the graph is the only invalidation mechanism. Write compact JSON; this last part needs no
  schema change and can happen now.
- **Contract touched:** the manifest schema version. The store holds 195 generations in the
  current schema, and retention reads them. Either keep a reader for the old schema or prune
  before the bump.
- **Gain:** about 51 MB to about 33 MB per publication, and one account of causality instead
  of two.
- **Effort:** M.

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
- **Decision needed:** this is a question of procedure and belongs to the owner.
- **Effort:** S–M.

## I4 · Two identity corrections to schedule with the same rebuild

**Evidence:** Checked. The findings are in [01](01-harness-structure.md) S7.

- Add restriction labels to the ontology dependency edges in `matching.ts`. This changes the
  capability hashes of the five specs that declare restrictions.
- Replace `localeCompare` in the lens policy hash with a code-unit comparison. Confirm whether
  the published `lens_policy_hash` changes; if it does, it changes with a release.

Both are a few lines of code. They are listed here only because they move persisted or
published identities.

## One rebuild, not four

Each of these changes inputs that the graph tracks:

- I1 (source closures),
- I2 (manifest schema),
- I4 (capability hashes),
- [04](04-gates-and-cli.md) G4 (the source bytes of the slow spec modules),
- [01](01-harness-structure.md) S1, if the identity registry cannot keep the version string.

Land them on one branch and pay for one authoritative reconstruction. Land the guard from
[05](05-delta-generation.md) D2 first, so that this rebuild is the last one that depends on
someone remembering a flag.

## Considered and not recommended

- **A database-backed store.** Parsing is not the bottleneck
  ([05](05-delta-generation.md)).
- **A generic build-graph tool.** See [07](07-external-tools.md).
- **Moving the label-dependency modules into their own directory, or regrouping `src/lib`.**
  See [01](01-harness-structure.md).
- **Splitting `src/types/problems.ts` by family.** Not assessed. Note that I1 removes the main
  performance argument for it: after I1, a type-only edit to that file no longer invalidates
  the 596 nodes that depend on it.
