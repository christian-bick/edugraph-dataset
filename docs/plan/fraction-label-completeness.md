# Fraction label completeness repair

**Status: released and handed off on December 5, 2026.**

**Created: 2026-12-03.**  
**Owner: edugraph-dataset.**

## Objective

Repair incomplete number-kind annotations for fraction tasks. Once that lens is annotated,
each artifact must carry its complete, most-specific justified claims under
[SPEC-13](../spec-general.md#spec-13--an-annotated-lens-is-complete-and-precise-coverage-only-requires-its-presence).
Start with the confirmed number-line defect, apply the same review to the confirmed related
owners, and adjudicate the bounded audit shortlist before declaring the repair complete.

The existing [label architecture](../label-architecture.md) and
[shared fraction-claim helper](../../src/lib/fraction-claims.ts) provide the implementation
foundation. This is adoption of the existing contract by mathematical owners. No ontology,
lens activation, classifier architecture or inference API change is anticipated.

## Evidence and baseline

The review used dataset **v0.37.0-02**, ontology **0.37.0**, and released source
`81625da4c9df9909a1e213c917597fa833466823`. The inspected owner/helper files still matched that
source at the December 3 review. Pin the actual implementation checkout and immutable
generation snapshot again before making changes.

The classifier's inspected cohort contained 3,982 training and 128 checkpoint-selection
images. Of these, **eight training images and one selection image** came from
`fraction-number-line`; all omitted their applicable denominator label while activating
number-kind supervision. This is a confirmed nine-image count in that cohort, not a count
for the entire release. The reserved 774-image classifier final assessment was not inspected.

The clearest example is a task asking the learner to locate **11/6**. Its annotation includes
`ImproperFractions` but omits `SixthFractions`. Other inspected training examples show
**1/6** and **8/6** with the same omission. Absent-lens masking cannot protect these examples:
a supplied number-kind label activates supervision of the whole family.

Examples below show the relevant claim subset, not the complete artifact annotation:

| Required mathematical evidence | Before | Required correction |
| --- | --- | --- |
| Locate 11/6 | ImproperFractions | Retain ImproperFractions; add SixthFractions |
| Locate 1/6 | UnitFractions | Retain UnitFractions; add SixthFractions |
| Represent a whole as 4/4 | ImproperFractions + IntegerNumbers | Retain both; add QuarterFractions |

The original review left open whether the `1/6` construction step added a unit-fraction
claim. The task explicitly asks learners to construct and count equal steps, and the
solution names the step. The repaired profile includes it alongside the endpoint.

## Implementation ledger

The implementation started from source `5263243b125631d488abf9fe348207843c04db43` and
CCSS snapshot `4975bb746fbcadc7e932ce7b1aca1de8773d17efe8953749aff9852960edc713`
under ontology `0.37.0`. That snapshot stores 4,884 images across 360 generator/view
pairs. The fourteen priority owners account for 236 prior images across 39 pairs.
The [matching diff](../harness/targets-matching.md) uses production-normalized targets.

| Priority owner | Disposition and evidence |
| --- | --- |
| `fraction-number-line` | Repair. The task explicitly asks for equal partitioning and counting off `1/d` steps. Locating `11/6` warrants Unit, Improper and Sixth. The printed axis labels are context. Preserve the unit-endpoint requirement for a target requesting a unit fraction. The baseline has three Grade 3 routes and an existing Grade 6 route. |
| `fraction-equivalence` | Repair. Recognizing `1/2 = 2/4`, scaling each term by 2, and multiplying by `2/2 = 1` assess different quantities. Keep separate profiles for those projections. |
| `fraction-comparison` | Repair. Comparing `1/3` and `2/3` requires Third, Unit and NonUnit. A benchmark comparison can also assess the written `1/2`. |
| `fraction-benchmark-arithmetic` | Repair. The estimate and reasonableness views share their operands, reference and bounds. For `1/2 + 1/3`, a reasonableness proposal of `5/6` adds Sixth. Estimation assesses the nearest-quarter estimate. |
| `fraction-whole-equivalence` | Repair. Writing one whole as `4/4` warrants Quarter, Improper and Integer. |
| `fraction-unit-partition-model` | Repair. Sharing `1/2` among three people requires describing `1/6`. The two are assessed quantities. The whole frame count and fraction notation stay distinct. |
| `fraction-unit-sharing-relations` | Repair. The inverse of sharing `1/2` among three people assesses `1/6 × 3 = 3/6 = 1/2`, including the written non-unit fraction. |
| `fraction-arithmetic` | Repair. `1/3 + 2/3 = 3/3` warrants Third, Unit, NonUnit, Improper and Integer. Unlike-denominator routes include the original quantities and written conversion work. The original operands govern operand relations. |
| `fraction-products` | Repair. The calculation `5/6 × 5/2 = 25/12` warrants Sixth and Half, Improper and the actual operand relations. Include the required one-part quantity on the derivation route. |
| `fraction-product-relations` | Repair. The same product warrants both written operand denominations and their assessed relations. The story and word tasks assess the product and its operands. |
| `fraction-scaling` | Repair. Scaling `3` by `2/5` assesses the given quantity, multiplier and one-part explanation. The unasked product `6/5` does not supply an improper-fraction claim. |
| `fraction-scale-relations` | Repair. The comparison asks whether the result is smaller, equal or larger for the written multiplier and explains the required part. |
| `fraction-division-relations` | Repair. Assess the original written operands, simplified quotient, complete groups, labelled tick unit and a nonzero partial group. A selected inverse witness adds its written product. |
| `fraction-quotient-model` | Repair. Assess the original fraction for a whole-number quotient and the written unit divisor for a group-count task. An integer original operand does not qualify as an integer-only division exercise. |

The bounded adjacent review identified missing written-fraction or precision claims in
rational number-line, measurement number-line, measurement word problems, tenths equivalence,
decimal notation, decimal place-value expanded and scaling, and the decimal multiplication
and division method tasks. The decimal positioning view receives decimal claims for its
marked value. Conversion projections additionally assess the fraction it represents.
No written-fraction defect was found in the reviewed decimal comparison, power-ten pattern,
rounding, numeral-name or standard decimal algorithm routes.

## Matching and allocation comparison

The production matching diff retained all 1,547 targets and 2,024 target/generator/view
matches. It identified 310 revised generation plans. The rational and measurement
positioning views read a supplied scale, so they cannot qualify for the Grade 3 targets
that require constructing a unit partition or iterating it. For example, counting two
quarters to locate `1/2` does not show `1/2` as the first of two equal parts of the whole.

The canonical build preserved all 4,884 sample keys across 360 generator/view pairs,
including 3,982 training and 902 validation images. Split checks found no leakage or
redundancy and preserved training evidence for every matched task. The 70 allocated
tuples without validation evidence were already absent from the baseline split.

## Canonical acceptance

The first affected build rendered 818 images across 57 generator/view pairs. The first
live VQA pass reused 4,497 verdicts and evaluated 387 images. Thirteen images failed. The
repair pass clarified the decimal grid origin and cell-area question, required the written
part in scaling and partition tasks, used the full improper numerators in mixed product
equations, and made inverse division evidence visible where assessed. Quotient views that
ignore an inverse witness now exclude that choice. The canonical repair pass rendered 112
images across 23 affected pairs. It evaluated 27 images and reused 4,857 valid verdicts.
All 4,884 images passed VQA.

The final local snapshot is
`c6b9592a51b1386269d11f3ce29a0fe2dae0ee7fee3497d9319ad60be5abad85`.
Removing the superseded quotient resolvers required refreshing the source fingerprint.
That last build re-rendered 26 quotient images and preserved every accepted PNG and label set.
Compared with the baseline, 373 images have revised label sets and 320 have revised PNG
bytes. These changes span 23 mathematical owners and projections, 46 views and 54
generator/view pairs.
The amended weighted selection plans can change the concrete example produced by a seed.
Existing competency matches, sample keys, split counts and the ontology are preserved.

The strict audit checked all 4,884 PNGs and found complete passing coverage from 4,882
distinct cache keys. It reported three same-label byte-duplicate groups as warnings. One is
new: the Grade 5 and Grade 6 unit-partition solution render the same mathematical example.
The cache churn report counts 318 changed images with cache records on both sides. A unit
sharing question gained its own verdict and a unit partition solution now shares a verdict,
accounting for the two other changed PNGs without adding or removing dataset samples.
The local union rebuild kept all 3,982 training and 902 validation images. Its separate
image-byte audit reproduced the same three warnings with zero errors. Every published
metadata row in the local union matches the final CCSS snapshot.

## Verification results

- The full repository check passed, including strict annotation validation and Biome.
- The affected check passed 1,446 tests and every affected generator coverage threshold.
  The subsequent resolver cleanup passed its 29 focused tests.
- The full Vitest rerun passed all 11,005 tests and the generator coverage gate. It used
  a 30-second per-test timeout after the integer facts integration test timed out under
  concurrent load and passed in isolation. Generator coverage was 98.89% statements
  and 97.59% branches.
- The policy change detector found no files that require human approval.

Representative saved images were inspected in both modes. One Grade 3 solution locates
`2/6` by counting two `1/6` jumps. A Grade 6 inverse solution shows that `3/4 ÷ 2/3 = 9/8`
and checks it using `18/24 = 3/4`. A Grade 4 conversion solution shows `7/10 = 0.7` on
the corresponding equal-share grid.

## Release and handoff record

The December 5, 2026 release `v0.37.0-03` was built from source
`29b7c13b057b85d503b6a0b54227d422dbd21409` on ontology `v0.37.0`. Release CI confirmed
exact passing VQA coverage for all 4,884 images. The published split metadata matched the
accepted local union, with 3,982 training and 902 validation rows. The production explorer
served the verified release tag and source commit.
[GitHub Release](https://github.com/christian-bick/edugraph-dataset/releases/tag/v0.37.0-03) ·
[Release run](https://github.com/christian-bick/edugraph-dataset/actions/runs/47515812780) ·
[Explorer deployment](https://github.com/christian-bick/edugraph-dataset/actions/runs/47517838928)

Hugging Face tag `v0.37.0-03` resolves to dataset commit
`09f592a3068b9ca3b086c260299d90e3abad1b12`. Its `label-lenses.json` matched the GitHub
Release asset byte for byte. The catalog retained the 12 lenses, 101 members and conflict
definitions from `v0.37.0-02`. Sorting ontology assertions by code unit accounts for the
policy hash change. The file's SHA-256 is
`56e405ed3d2b4e99ce449ad21f077017132fe4078782eab2e035b455c5360bde`.
[Pinned dataset](https://huggingface.co/datasets/christian-bick/edugraph-exercises/tree/09f592a3068b9ca3b086c260299d90e3abad1b12) ·
[Verified catalog](https://huggingface.co/datasets/christian-bick/edugraph-exercises/resolve/09f592a3068b9ca3b086c260299d90e3abad1b12/label-lenses.json)

The handoff records the immutable revision, catalog checksum and correction summary.
It carries forward gold-only lens activation, exact-set scoring, absent-lens masking and
the independent operand-width roles. The epoch-one-through-four reports retain their
original gold. The handoff requires a separate record for any corrected-gold rescoring and
keeps the final assessment reserved for its intended evaluation. [edugraph-classify #7](https://github.com/christian-bick/edugraph-classify/issues/7)

## Scope inventory

### Confirmed owners

These seven generators admit explicit fractions with named denominators without supplying
the corresponding denominator claims. They are confirmed source defects; the number of
affected released images outside the inspected number-line cohort remains to be measured.

| Generator | Evidence / shared repair boundary |
| --- | --- |
| [fraction-number-line](../../src/generators/fraction/fraction-number-line/spec.ts) | Kind and range are selected first; denominator 2, 3, 4, 6 or 8 is chosen afterward. |
| [fraction-equivalence](../../src/generators/fraction/fraction-equivalence/spec.ts) | Equivalent pairs use named denominators; declarations retain only broad proper-fraction claims. |
| [fraction-comparison](../../src/generators/fraction/fraction-comparison/spec.ts) | Named denominators occur alongside broad proper and comparison-relation claims. |
| [fraction-benchmark-arithmetic](../../src/generators/fraction/fraction-benchmark-arithmetic/spec.ts) | Operands and explicit quarter benchmarks can require denominator claims absent from the declarations. |
| [fraction-whole-equivalence](../../src/generators/fraction/fraction-whole-equivalence/spec.ts) | Whole-number fractions use denominators 2, 3, 4, 6 or 8, but declarations provide improper/integer claims only. |
| [fraction-unit-partition-model](../../src/generators/fraction/fraction-unit-partition-model/spec.ts) | Unit dividend and quotient can require denominator claims; shares the unit-sharing domain below. |
| [fraction-unit-sharing-relations](../../src/generators/fraction/fraction-unit-sharing-relations/spec.ts) | Same shared mathematical domain and incomplete unit-fraction declaration. |

These are approximately six repair families because the two unit-sharing generators share
one domain. Inspect all justified number-kind claims in each repaired family, including
unit/non-unit precision, integer-valued fractions and assessed relations; do not fix only the
first missing denominator and assume the rest of the lens is complete.

### Priority audit shortlist

The following seven additional owners require bounded review. They are **candidates, not
seven more confirmed defects**:

- `fraction-arithmetic`
- `fraction-products` and `fraction-product-relations`
- `fraction-scaling` and `fraction-scale-relations`
- `fraction-division-relations`
- `fraction-quotient-model`

Record a disposition for each of the fourteen priority owners: confirmed repair, already
correct with evidence, or a specific unresolved contract question.

For a bounded adjacent check, inspect `rational-numberline-values`,
`measurement-number-line`, `measurement-word-problems`, and decimal/fraction presentation
routes. Add an owner to the repair inventory only after establishing a concrete
counterexample. Not importing the shared helper is not itself a defect.

Existing rectangle, prism, coordinate and measurement-line-plot profiles demonstrate reuse
of the helper. Explicit denominator declarations in other measurement owners may also be
correct. Likewise, `fraction-tenths-equivalence` already declares `TenthFractions`; that
fact does not establish completeness of its other number-kind claims, nor justify counting
it as a denominator omission without evidence.

## Implementation sequence

### 1. Freeze the baseline and complete the repair ledger

- [x] Record source revision, ontology/catalog provenance, generation snapshot, matching
  plans and acceptance records.
- [x] For each priority owner, identify exact targets, compatible views, mathematical
  quantities, operand groups and required notation in question and solution projections.
- [x] Enumerate finite domains where feasible. Record a concrete before/after claim example
  for each finding and cite SPEC-13 plus the relevant ownership rule.
- [x] Count affected generator/view pairs and existing artifacts from the same snapshot.
  Separate confirmed defects from audit candidates and avoid adding overlapping counts.
- [x] Resolve the number-line unit-step boundary explicitly. Keep incidental tick labels,
  numerator/denominator components and required mathematical quantities distinguishable.

The first package has a known boundary: one generator, one view
(`numbers-fraction-line`), two Grade 3 CCSS mappings and three authored target variants.
The other similarly named number-line views accept different payloads. Targets remain
partial requests; do not add every artifact-level claim to the curriculum targets.

### 2. Repair fraction-number-line as the reference package

- [x] Extend the owning configuration/specification so the denominator claim is selected
  before generation, correlated with kind and canonical range.
- [x] Use the shared fraction helper to classify the approved quantities and group native
  candidates by their complete claim sets. Prefer existing weighted resolvers and profile
  patterns, such as [rectangle-area-profiles.ts](../../src/generators/fraction/rectangle-area-profiles.ts).
- [x] Preserve the existing 36 native fraction pairs and their conditional probabilities.
  Denominator refinement alone splits seven nonempty kind/range configurations into
  seventeen kind/range/denominator profiles; an expanded quantity contract may refine these
  further. Equal probability per denominator would not preserve the old distribution.
- [x] Generate only from the selected profile. Keep the existing numerator/denominator
  payload and verify the consuming view without assuming a renderer change is necessary.
- [x] Prove completeness, feasibility, original-domain coverage and weighting with tests.

This follows [SPEC-6](../spec-general.md#spec-6--reuse-shared-resolvers-pass-them-as-references),
[SPEC-G2](../spec-generator.md#spec-g2--the-schema-maps-to-abstract-mathematical-configuration-only)
and [IMPL-G3](../implementation-generator.md#impl-g3--ontology-labels-are-resolved-outside-the-generator).
Do not append labels after observing a random payload; generator output remains mathematical
data and the owning plan resolves its annotations.

### 3. Migrate the remaining confirmed families

- [x] Apply the reference pattern to equivalence/comparison, benchmark arithmetic and the
  shared unit-partition/sharing domain in separate, reviewable change slices.
- [x] Complete the seven-candidate audit and repair additional confirmed cases using the
  same owner-level approach.
- [x] Preserve written notation where the task requires it: do not reduce fractions merely
  to select a different denominator label. Do not invent a denominator label for values
  outside the ontology's named denominator vocabulary.
- [x] Include relation claims only for assessed operand groups. Review required intermediate
  and final values using the owning task contract, rather than scanning every numeral.
- [x] Check matching through ontology ancestry: fixed-denominator labels must not accidentally
  admit targets requiring a common-denominator relationship between assessed operands.
  Preserve the existing distinction between a fraction's denomination and an operation's
  required operand relation.
- [x] Update views, payload contracts or checklists only where the observable task requires
  a change. Verify all compatible consumers whenever a payload contract changes.
- [x] Preserve native mathematical domains and sampling laws. Record any unavoidable change
  in task identity, matching or allocation separately from the annotation repair.

Use [SPEC-G3](../spec-generator.md#spec-g3--declare-the-area-and-scope-capabilities-the-math-produces),
[SPEC-8](../spec-general.md#spec-8--no-duplicate-parameterization-across-the-generatorview-pair),
[IMPL-G6](../implementation-generator.md#impl-g6--a-payload-contract-change-is-a-two-module-change)
and [CHK-V6](../checklist-view.md#chk-v6--keep-one-minimal-observable-contract-per-view).
The shared dependency graph checks supplied labels; semantic completeness needs tests of the
owner's mathematics and observable projection.

### 4. Verify source behavior and generation plans

- [x] Add independent expected-label cases for unit, non-unit, improper, integer-equivalent
  and mixed fractions where supported. Include named and unnamed denominators.
- [x] Test all finite profile boundaries and infeasible combinations. Expected results must
  not merely call the same helper used by the implementation.
- [x] Verify question and solution projections, target coverage, complete active-lens sets
  and unchanged ownership of unrelated labels.
- [x] Verify deterministic replay under the new plans and explicitly compare old/new
  mathematical support and weights. Refined plan identities may change seeds and concrete
  samples; unchanged target IDs do not guarantee identical images. Confirm that unrelated
  routes retain their plans and behavior.
- [x] Run focused unit/integration suites, then the required repository checks and coverage
  workflow. Review matching and generation-plan changes before rendering.

Use the [content-authoring workflow](../content-authoring.md#inner-loop-and-completion-gate), including `npm run check`,
`npm run test:coverage` and the relevant integration suites. Keep intermediate reports in
`temp/`; do not hand-edit generated metadata or validation caches.

### 5. Regenerate and accept the affected dataset

- [x] Use the persisted dependency graph to determine the exact affected closure. Regenerate
  affected generator/view pairs through the canonical container workflow.
- [x] Inspect representative question/solution images and run required VQA for changed
  artifacts and annotation identities. Do not reuse stale verdicts because pixels look similar.
- [x] Validate annotations, target associations, matching, split integrity, image integrity,
  cache identities and acceptance records. Review label and sample-count deltas.
- [x] Record the final count of repaired owners, views and artifacts, with any remaining
  limitations tied to concrete contracts.

Follow the [command reference](../commands.md) for scoped regeneration and acceptance. Measure the actual
closure after profile changes; do not assume the nine known classifier images are the entire
regeneration scope.

### 6. Release and downstream handoff

- [x] Prepare a new dataset revision after acceptance, with release notes containing the
  corrected examples, affected owners and compatibility implications.
- [x] Export and validate the lens catalog from the same immutable dataset revision. Membership
  and ontology are expected to remain unchanged; provenance must identify the new release.
- [x] Hand off the immutable revision and a correction summary to edugraph-classify.
- [x] Preserve original epoch-one-through-four reports and their original gold annotations.
  Any corrected-gold rescoring must be separately identified; do not overwrite historical scores.

The reserved classifier final assessment remains reserved for its intended evaluation.
Do not use its examples to choose repairs or enrich training. Broader training-data diversity,
rare-label balancing, learning-rate experiments and new training runs are separate follow-ups.
Completion of this document does not start implementation, regeneration, publication or training.

## Acceptance and effort

The task is complete when every priority owner has an evidenced disposition, all confirmed
in-scope defects have tested complete profiles, affected artifacts pass normal acceptance,
and the corrected dataset revision and downstream handoff are recorded. An unresolved
semantic decision must remain explicit rather than being hidden by a presence-only check.

Planning estimate: **half a day to one day** for the isolated number-line package, and
approximately **three to five focused engineering days** for the broader fraction pass if
the remaining cases fit these patterns. Generation/VQA turnaround is additional. Re-estimate
after the owner/view ledger: the full affected-view and release-image counts are not yet known.

Commit and push completed work in coherent slices: plan/inventory, number-line reference
repair, related family packages, then accepted artifacts and release documentation.
