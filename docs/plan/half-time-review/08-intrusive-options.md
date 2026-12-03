# 08 · The few larger changes that would pay for themselves

Evidence levels are defined in the [index](README.md). Everything else in this review is
incremental. The four items here each touch a contract: identity inputs, the manifest schema,
a published hash, or an established procedure. Three of them need an authoritative rebuild and
should share one.

## I1 · Keep type-only dependencies out of the render closure

**Evidence:** the walker is Checked; the replay of stored plans is Reported. The finding is
[05](05-delta-generation.md) D1.

- **Change:** `ModelSourceIndex` stops following type-only import and export declarations and
  type-only specifiers. Files that contain no runtime statement stop being render inputs.
- **Why it is safe in principle:** the walker still follows every value import. If a type file
  gains a constant or an enum, the file that uses it imports a value, and the edge returns.
  Without `import type` discipline the change is merely less effective, never wrong: an
  unmarked import is followed as before. With `verbatimModuleSyntax`
  ([07](07-external-tools.md)) it is fully effective.
- **What must stay:** matching depends on payload types. That dependency has to keep flowing
  through the extracted problem-type records, not through the source closure. Confirm this
  before the change; it is Reported, not Checked.
- **Contract touched:** pair input hashes and the matching source hash. Adoption costs one
  authoritative reconstruction in which every pair re-renders. Pixels should be identical.
  Whether VQA cache keys survive depends on whether they are bound to image content or to input
  hashes; confirm this first.
- **Gain:** 12 of the last 45 delta generations were complete re-renders caused by a pure type
  file. In the latest case the plan would have covered 44 images, not 4,884.
- **Acceptance test:** `report:churn` shows no pixel churn after the rebuild, and a replay of
  the twelve historical plans yields the reduced sets.
- **Effort:** M.

A more general variant was not assessed: digest the type-erased output of a source file, not
its bytes. Comment-only and type-only edits would then be invisible everywhere. It costs a
transpile per file per observation and changes every source digest. Consider it only if I1
leaves many unnecessary rebuilds.

## I2 · Consolidate the generation manifest at the next schema bump

**Evidence:** Checked for `last_execution`; Reported for the entry-level hashes. The findings
are [05](05-delta-generation.md) D3 and D7.

- **Change:** move the execution plan out of the manifest into a small sidecar log and store
  its node set once. Remove the entry-level `input_hash` and `content_hash` comparison, so that
  the graph is the only invalidation mechanism. Write compact JSON; this last part needs no
  schema change and can happen now.
- **Contract touched:** the manifest schema version. The store holds 195 generations in the
  current schema, and retention reads them. Either keep a reader for the old schema or prune
  before the bump.
- **Gain:** about 51 MB to about 32 MB per publication, and one account of causality instead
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
