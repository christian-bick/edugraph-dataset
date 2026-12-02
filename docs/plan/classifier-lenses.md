# Classifier lens adoption

**Remaining downstream work in edugraph-classify.** Dataset-side annotation consolidation,
quantity repairs, catalog export and the recorded `v0.37.0-02` release are complete; see the
[consolidation history](../history/012-numeric-annotation-consolidation.md).

This document is the upstream handoff. Track and implement the training/evaluation work in
**edugraph-classify** when adopting the newer dataset contract; it is not an open implementation
package for this repository.

## Implementation contract

Load `label-lenses.json` from the same immutable dataset revision as the images and metadata.
Normalize public short label names to the catalog's full IRIs. Older releases without the
catalog do not implicitly acquire this supervision policy.

- Derive active lens IDs from nonempty intersections between **gold/reference labels** and
  catalog members. Predicted presence must not activate supervision.
- Within an active lens, score the exact complete gold set. Missing, extra or unnecessarily
  broad labels are errors; do not expand ontology ancestors for this comparison.
- Mask absent lenses during training and evaluation, including predictions within those lenses.
- Preserve ordinary supervision for labels outside the catalog, including Areas and Abilities.
- Keep smallest, largest, dividend and divisor operand-width lenses independent.

Inference may filter labels to requested lenses. Training on a shorter serialized label list
alone does not establish absent-family masking.

## Acceptance

- [ ] Test gold-only activation, inactive-family masking, complete-set errors, separate operand
  roles and unchanged unlensed supervision.
- [ ] Verify revision/policy provenance and measure fine-tuning outcomes under this contract.

The dataset guarantee is [SPEC-13](../spec-general.md#spec-13--an-annotated-lens-is-complete-and-precise-coverage-only-requires-its-presence).
Geometry, algebra and analysis examples can extend competence selectively under the same
complete-when-present rule; exhaustive domain annotation is not a prerequisite.
