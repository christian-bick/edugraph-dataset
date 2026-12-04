# Fraction label completeness repair

**Status: planned; implementation has not started.**  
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

The exact quantity contract must also decide whether other independently assessed quantities
require additional claims. In particular, treating the implicit 1/6 construction step as an
additional unit-fraction claim is an open owner-contract question, not an already confirmed
defect.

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

- [ ] Record source revision, ontology/catalog provenance, generation snapshot, matching
  plans and acceptance records.
- [ ] For each priority owner, identify exact targets, compatible views, mathematical
  quantities, operand groups and required notation in question and solution projections.
- [ ] Enumerate finite domains where feasible. Record a concrete before/after claim example
  for each finding and cite SPEC-13 plus the relevant ownership rule.
- [ ] Count affected generator/view pairs and existing artifacts from the same snapshot.
  Separate confirmed defects from audit candidates and avoid adding overlapping counts.
- [ ] Resolve the number-line unit-step boundary explicitly. Keep incidental tick labels,
  numerator/denominator components and required mathematical quantities distinguishable.

The first package has a known boundary: one generator, one view
(`numbers-fraction-line`), two Grade 3 CCSS mappings and three authored target variants.
The other similarly named number-line views accept different payloads. Targets remain
partial requests; do not add every artifact-level claim to the curriculum targets.

### 2. Repair fraction-number-line as the reference package

- [ ] Extend the owning configuration/specification so the denominator claim is selected
  before generation, correlated with kind and canonical range.
- [ ] Use the shared fraction helper to classify the approved quantities and group native
  candidates by their complete claim sets. Prefer existing weighted resolvers and profile
  patterns, such as [rectangle-area-profiles.ts](../../src/generators/fraction/rectangle-area-profiles.ts).
- [ ] Preserve the existing 36 native fraction pairs and their conditional probabilities.
  Denominator refinement alone splits seven nonempty kind/range configurations into
  seventeen kind/range/denominator profiles; an expanded quantity contract may refine these
  further. Equal probability per denominator would not preserve the old distribution.
- [ ] Generate only from the selected profile. Keep the existing numerator/denominator
  payload and verify the consuming view without assuming a renderer change is necessary.
- [ ] Prove completeness, feasibility, original-domain coverage and weighting with tests.

This follows [SPEC-6](../spec-general.md#spec-6--reuse-shared-resolvers-pass-them-as-references),
[SPEC-G2](../spec-generator.md#spec-g2--the-schema-maps-to-abstract-mathematical-configuration-only)
and [IMPL-G3](../implementation-generator.md#impl-g3--ontology-labels-are-resolved-outside-the-generator).
Do not append labels after observing a random payload; generator output remains mathematical
data and the owning plan resolves its annotations.

### 3. Migrate the remaining confirmed families

- [ ] Apply the reference pattern to equivalence/comparison, benchmark arithmetic and the
  shared unit-partition/sharing domain in separate, reviewable change slices.
- [ ] Complete the seven-candidate audit and repair additional confirmed cases using the
  same owner-level approach.
- [ ] Preserve written notation where the task requires it: do not reduce fractions merely
  to select a different denominator label. Do not invent a denominator label for values
  outside the ontology's named denominator vocabulary.
- [ ] Include relation claims only for assessed operand groups. Review required intermediate
  and final values using the owning task contract, rather than scanning every numeral.
- [ ] Check matching through ontology ancestry: fixed-denominator labels must not accidentally
  admit targets requiring a common-denominator relationship between assessed operands.
  Preserve the existing distinction between a fraction's denomination and an operation's
  required operand relation.
- [ ] Update views, payload contracts or checklists only where the observable task requires
  a change. Verify all compatible consumers whenever a payload contract changes.
- [ ] Preserve native mathematical domains and sampling laws. Record any unavoidable change
  in task identity, matching or allocation separately from the annotation repair.

Use [SPEC-G3](../spec-generator.md#spec-g3--declare-the-area-and-scope-capabilities-the-math-produces),
[SPEC-8](../spec-general.md#spec-8--no-duplicate-parameterization-across-the-generatorview-pair),
[IMPL-G6](../implementation-generator.md#impl-g6--a-payload-contract-change-is-a-two-module-change)
and [CHK-V6](../checklist-view.md#chk-v6--keep-one-minimal-observable-contract-per-view).
The shared dependency graph checks supplied labels; semantic completeness needs tests of the
owner's mathematics and observable projection.

### 4. Verify source behavior and generation plans

- [ ] Add independent expected-label cases for unit, non-unit, improper, integer-equivalent
  and mixed fractions where supported. Include named and unnamed denominators.
- [ ] Test all finite profile boundaries and infeasible combinations. Expected results must
  not merely call the same helper used by the implementation.
- [ ] Verify question and solution projections, target coverage, complete active-lens sets
  and unchanged ownership of unrelated labels.
- [ ] Verify deterministic replay under the new plans and explicitly compare old/new
  mathematical support and weights. Refined plan identities may change seeds and concrete
  samples; unchanged target IDs do not guarantee identical images. Confirm that unrelated
  routes retain their plans and behavior.
- [ ] Run focused unit/integration suites, then the required repository checks and coverage
  workflow. Review matching and generation-plan changes before rendering.

Use the [content-authoring workflow](../content-authoring.md#inner-loop-and-completion-gate), including `npm run check`,
`npm run test:coverage` and the relevant integration suites. Keep intermediate reports in
`temp/`; do not hand-edit generated metadata or validation caches.

### 5. Regenerate and accept the affected dataset

- [ ] Use the persisted dependency graph to determine the exact affected closure. Regenerate
  affected generator/view pairs through the canonical container workflow.
- [ ] Inspect representative question/solution images and run required VQA for changed
  artifacts and annotation identities. Do not reuse stale verdicts because pixels look similar.
- [ ] Validate annotations, target associations, matching, split integrity, image integrity,
  cache identities and acceptance records. Review label and sample-count deltas.
- [ ] Record the final count of repaired owners, views and artifacts, with any remaining
  limitations tied to concrete contracts.

Follow the [command reference](../commands.md) for scoped regeneration and acceptance. Measure the actual
closure after profile changes; do not assume the nine known classifier images are the entire
regeneration scope.

### 6. Release and downstream handoff

- [ ] Prepare a new dataset revision after acceptance, with release notes containing the
  corrected examples, affected owners and compatibility implications.
- [ ] Export and validate the lens catalog from the same immutable dataset revision. Membership
  and ontology are expected to remain unchanged; provenance must identify the new release.
- [ ] Hand off the immutable revision and a correction summary to edugraph-classify.
- [ ] Preserve original epoch-one-through-four reports and their original gold annotations.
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
