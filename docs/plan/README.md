# Remaining work

See [Grade 8](#ccss-grade-8) for the completed CCSS Grade 8 plan.
`show:imp-todos` and `show:ont-todos` list the current authored packages.
Numeric-scope consolidation, the remaining parity and ordinary-range reviews,
immutable-store retention, ontology adoption and the VQA LOW/HIGH rollout are implemented. See the
[concise history](../history/README.md); old batch counts are not current backlogs.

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

## CCSS Grade 7

The [CCSS Grade 7 target-spec plan](ccss-grade-07.md) maps 37 source leaves to proposed competencies and records the compound chance Scope family, verified production matches and module reuse decisions.

## CCSS Grade 8

The [Grade 8 spec](../../src/spec/ccss/grade-08.ts) covers all 33 standard leaves. The [approved plan](ccss-grade-08.md) documents the required evidence and module ownership.

The spec activates 159 permutations, including scatter-plot association interpretation using [ontology v0.39.0](https://github.com/christian-bick/edugraph-ontology/releases/tag/v0.39.0), the mixed-sign exponent target added in review, and all four `8.F.B.4` parameter-determination representations. The Grade 8 pair view owns `Area.OrderedCoordinatePair` for explicitly written pairs. The Grade 6 covariation table-and-graph view retains its existing contract.

## CCSS High School Algebra

The four plans are ready for review. They cover all 31 Algebra leaves in the tracked CCSS tree.

| Domain plan | CCSS leaves | Implementation TODOs | Ontology TODOs |
|---|---:|---:|---:|
| [Seeing Structure in Expressions (A-SSE)](ccss-highschool-a-sse.md) | 7 | 8 | 0 |
| [Arithmetic with Polynomials and Rational Expressions (A-APR)](ccss-highschool-a-apr.md) | 7 | 19 | 0 |
| [Creating Equations (A-CED)](ccss-highschool-a-ced.md) | 4 | 5 | 2 |
| [Reasoning with Equations and Inequalities (A-REI)](ccss-highschool-a-rei.md) | 13 | 23 | 2 |
## CCSS high school Functions

These Pass 1 plans are ready for review. Together they cover all 40 Functions standard leaves and propose 68 competency definitions across 31 implementation packages. F-IF.A.1 also proposes an ontology addition for functions between arbitrary sets.

- [F-IF — Interpreting Functions](ccss-highschool-f-if.md)
- [F-BF — Building Functions](ccss-highschool-f-bf.md)
- [F-LE — Linear, Quadratic, and Exponential Models](ccss-highschool-f-le.md)
- [F-TF — Trigonometric Functions](ccss-highschool-f-tf.md)
## CCSS high school Geometry

These six plans are awaiting review. They cover all 44 high school Geometry leaves in the [tracked CCSS tree](../../public/coverage/ccss-tree.json). The matching baseline is commit `9e622378` with `edugraph-ts@0.39.0`.

| Domain plan | Source leaves | Proposed active competencies | Implementation TODOs | Ontology TODOs |
|---|---:|---:|---:|---:|
| [G-CO · Congruence](ccss-highschool-geometry/highschool-g-co.md) | 13 | 1 | 31 | 8 |
| [G-SRT · Similarity, right triangles, and trigonometry](ccss-highschool-geometry/highschool-g-srt.md) | 12 | 0 | 20 | 0 |
| [G-C · Circles](ccss-highschool-geometry/highschool-g-c.md) | 5 | 0 | 13 | 0 |
| [G-GPE · Expressing geometric properties with equations](ccss-highschool-geometry/highschool-g-gpe.md) | 7 | 0 | 11 | 0 |
| [G-GMD · Geometric measurement and dimension](ccss-highschool-geometry/highschool-g-gmd.md) | 4 | 4 | 8 | 0 |
| [G-MG · Modeling with geometry](ccss-highschool-geometry/highschool-g-mg.md) | 3 | 0 | 1 | 3 |
| **Total** | **44** | **5** | **84** | **11** |

The five proposed active competencies reuse existing Grade 7 and 8 tasks for rigid-motion sequences, the circle-area derivation, and volume problems for cylinders, cones, and spheres. All 17 active permutations already have production matches. The 147 proposed implementation permutations have none.
## CCSS High School Number and Quantity

The four draft target-spec plans cover all 30 Number and Quantity leaves. They are ready for review before the target files are authored.

| Domain plan | Proposed target file |
|---|---|
| [N-RN · The Real Number System](ccss-highschool-n-rn.md) | `highschool-n-rn.ts` |
| [N-Q · Quantities](ccss-highschool-n-q.md) | `highschool-n-q.ts` |
| [N-CN · The Complex Number System](ccss-highschool-n-cn.md) | `highschool-n-cn.ts` |
| [N-VM · Vector and Matrix Quantities](ccss-highschool-n-vm.md) | `highschool-n-vm.ts` |
## CCSS high-school Statistics and Probability

The four proposed target-spec plans cover all 34 leaves in the high-school Statistics and Probability domain group. They are ready for review before the target files are authored.

- [S-ID — Interpreting Categorical and Quantitative Data](ccss-highschool-s-id.md)
- [S-IC — Making Inferences and Justifying Conclusions](ccss-highschool-s-ic.md)
- [S-CP — Conditional Probability and the Rules of Probability](ccss-highschool-s-cp.md)
- [S-MD — Using Probability to Make Decisions](ccss-highschool-s-md.md)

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

## Downstream classifier

Lens adoption belongs in **edugraph-classify** when it adopts the newer dataset contract.
The [classifier handoff](classifier-lenses.md) specifies gold-presence activation, exact-set
supervision, absent-family masking and ordinary unlensed supervision. The corrected `v0.37.0-03`
dataset and catalog are available for adoption. [edugraph-classify #7](https://github.com/christian-bick/edugraph-classify/issues/7)

## Deferred release follow-up

- [ ] **Recheck Hugging Face Dataset Viewer previews:** the hosted row browser failed for
  both CCSS splits while direct downloads worked. Revalidate when browser previews matter
  or during a later release. [Investigation and recheck steps](huggingface-dataset-viewer.md)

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
