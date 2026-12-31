# Remaining work

`show:imp-todos` and `show:ont-todos` list the current authored packages.
Numeric-scope consolidation, the remaining parity and ordinary-range reviews,
immutable-store retention, ontology adoption and the VQA LOW/HIGH rollout are implemented. See the
[concise history](../history/README.md); old batch counts are not current backlogs.

## Per-image lens supervision

The [twelve-lens audit](lens-supervision-audit.md) records the v0.40.0 baseline.
The [issue #31 plan](lens-supervision.md) records agreed coverage rules for
fourteen lenses, including separate dividend and divisor types. The
dataset pins the ontology preview and builds the fourteen-lens catalog.
The [reference-frame review](reference-frames.md) records seven agreed
triggers, 106 retained labels, 58 removals and 394 required additions on
the v0.40.0 snapshot. The [operand width review](operand-width-review.md)
records the agreed repairs for all 282 flagged preview images. The
[range review](lens-supervision.md#numeric-ranges) covers all 89 advisories,
including the [new upper bound for long multiplication](lens-supervision.md#long-multiplication-above-one-million).
The [implementation status](lens-supervision.md#implementation-status) records
the completed repairs and the reviews deferred beyond #31.
See the [release checks](../harness/release.md) for
the per-image supervision file and verification requirements.

## Spec authoring after lens supervision

[Reducing the work of writing a spec](spec-authoring-complexity.md) traces
two-step equations and decimal division from mathematical choices to labels.
It compares four approaches to simplifying specs while preserving matching
and sampling. Implementation is deferred until after PR #37.

## German mathematics standards alongside CCSS

Use the [IQB adoption plan](iqb/README.md) to resolve the remaining KMK Content
packages, author Processes independently for both standards, then compare their
evidence. The [source inventory](iqb/research.md) and [crosswalk](iqb/crosswalk.csv)
support the review. See [project history](../history/018-multiple-standards.md)
for the multi-standard explorer and [shared evidence](../history/019-shared-evidence.md)
for the reuse model.

## Half-time harness review

The [half-time review](half-time-review/README.md) concluded on 2026-12-03.
[PR #8](https://github.com/christian-bick/edugraph-dataset/pull/8) contains items #1–9 and #22. The cleanup branch addresses items #10–16. Each item links to its
review finding.

Safety and speed:

- [x] **Guard `--affected` against harness changes:** report "pipeline machinery changed" and
  suggest `--rebuild-graph` instead of exiting as clean
  ([D2](half-time-review/05-delta-generation.md)).
- [x] **Reject unknown CLI flags** in one shared parser
  ([S6](half-time-review/01-harness-structure.md)).
- [x] **Halve the unit loop:** fix the unit-tier glob, run the pure-logic tier without
  isolation once the `vi.mock` files sit in an isolated project and the seed is reset per
  file, re-tier four `src/lib` tests and split the 66 s file
  ([T1–T4](half-time-review/03-test-performance.md)).
- [x] **Speed up scripts and `check`:** a lean Vite config for CLI scripts, and `check` steps
  that run concurrently in one process ([G1–G2](half-time-review/04-gates-and-cli.md)).
- [x] **Count type-file invalidations** with a work counter
  ([D1](half-time-review/05-delta-generation.md), step 1).
- [x] **Pin the complete graph of the manifest fixture** in a golden snapshot, and delete the
  dead `semanticSnapshots` fallback ([D9](half-time-review/05-delta-generation.md)).
- [x] **Write generation manifests as compact JSON** in the schema-10 bundle introduced by #9
  ([D3](half-time-review/05-delta-generation.md#d3--every-publication-writes-a-full-51-mb-manifest-a-third-of-it-unread-or-blank)).

Code prepared for the combined canonical rollout:

- [x] **Stop type-file edits from re-rendering the dataset:** give problem-type membership an
  identity, then drop runtime-inert files and type-only edges from the closures
  ([I1](half-time-review/08-intrusive-options.md)).
- [x] **Consolidate the generation manifest at schema 10.** The VQA freshness gate covers
  removed pairs, orphan rows and pairs without rows. The PR also includes both identity
  corrections and the cheaper spec imports. [I2 and I4](half-time-review/08-intrusive-options.md),
  [D7](half-time-review/05-delta-generation.md) and [G4](half-time-review/04-gates-and-cli.md).
- [x] **Count render work and reuse one page pool** across the run. The native fixture matched
  all 16 PNGs byte for byte. [D4](half-time-review/05-delta-generation.md#d4--rendering-creates-a-browser-context-for-almost-every-small-batch).
- [x] **Verify the original schema-10 rollout.** The identical-input CCSS replay rendered all
  4,884 images and reused all 529 shards. It wrote zero new shards.
  [Replay results](half-time-review/README.md#identical-input-ccss-replay)

Rollout cleanup and test procedure:

- [x] **Memoise capability hashes during matching**
  ([G6](half-time-review/04-gates-and-cli.md)).
- [x] **One selection-inspection function,** one evaluation per subject and cached evaluator
  maps ([L1](half-time-review/02-labelling-rollout.md)). The full `audit.json` stays.
- [x] **Retire the rollout scaffolding** in one pass
  ([L2](half-time-review/02-labelling-rollout.md)).
- [x] **Drop the hand-maintained source list from the audit hash:** nothing reads the hash,
  and the audit now binds provenance to the evaluator policy and locked ontology
  ([L5](half-time-review/02-labelling-rollout.md)).
- [x] **Introduce the proof tier and the sunset rule:** catalog-wide proofs leave
  `npm run test`; retention proofs are deleted after the first release that follows their
  migration ([I3](half-time-review/08-intrusive-options.md)).
- [x] **Document the new module anatomy** and widen the coverage gate to it
  ([L7](half-time-review/02-labelling-rollout.md)).
- [x] **Replace the harness import of one generator's identity rule** with a registry
  ([S1](half-time-review/01-harness-structure.md)).

Gates, CI and agent ergonomics:

- [x] **Split the mandatory docs** into a small core and routed references
  ([A1](half-time-review/06-coding-agents.md)).
- [x] **Update the agent tooling:** skills use `check:affected` and one shared completion gate,
  a harness-change table and skill, a checked permission list, `prune:temp`, corrected coverage
  guidance and a tidied script list ([A2–A5, A8, A9](half-time-review/06-coding-agents.md)).
- [ ] **One shared entropy rule** for generators and views, cited by the source scanner in
  place of IMPL-4 ([G9](half-time-review/04-gates-and-cli.md)).
- [ ] **Wire `report:splits` into the release job** and derive the `check:affected` mapping
  from import closures ([G7–G8](half-time-review/04-gates-and-cli.md)).
- [ ] **Shard `test:all` over two CI jobs** and run `check` as a parallel job; the test suite
  is 80% of the validation job ([G11](half-time-review/04-gates-and-cli.md)).
- [ ] **Try the native TypeScript compiler** for `check:types` in a one-hour trial
  ([external tools](half-time-review/07-external-tools.md)).

## Future coverage and content

These changes are explicitly deferred. The coverage investigation has its own future plan;
domain and supervision expansions wait for a decision to broaden that coverage.

- [ ] **Diagnose held-out coverage gaps:** follow the [future coverage plan](held-out-coverage.md)
  to distinguish allocation gaps, exhausted mathematical domains, singleton tasks and other
  causes before changing generation or adding content. The recorded accepted baseline has
  129 of 412 labels without validation samples; refresh the evidence against a pinned snapshot.
- **Offset-domain expansion (deferred):** include zero results and appropriate digit-boundary
  crossings for 1.NBT.C.5 and 2.NBT.B.8, such as `99 + 10 = 109` and `100 - 100 = 0`.
  The Grade 2 starting cutoff of 900 remains an accepted approximation. The old unbounded
  direct-configuration concern is resolved by finite canonical profiles.
- **Quantitative activation (deferred):** a calibrated liquid-jug task and two shape-count
  construction selections fall outside N1. Broader numeric supervision is an optional policy
  expansion. If pursued, establish an independently justified quantitative condition or
  AngleCount/VertexCount evidence; MeasuringVolume/ShapeClassification also cover qualitative
  tasks and must not be widened solely to capture these examples.

## Accepted limitations

The separate VQA accuracy benchmark is intentionally not pursued; the production LOW/HIGH
workflow is retained on the basis of practical experience.

The multiplication-overflow range exception, advisory missing-range policy, three same-label
duplicate-image warning groups and the existing uncertain-VQA passing policy are retained.
The broader ontology roadmap belongs to the ontology repository. Further semantic repairs
require a concrete counterexample and an owning contract; broad completeness is not an open
consolidation task.

The [source-backed label-policy reference](../label-policy.html)
remains available as an explanatory aid. Historical experiments and completed corrections are
indexed under [history](../history/README.md).
