# Remaining work

Reviewed against source and the latest accepted records on **2026-12-02**.
`show:imp-todos` and `show:ont-todos` report **zero CCSS implementation and ontology TODOs**,
including Grade 6. Numeric-scope annotation consolidation, canonical ranges, quantity-contract
repairs, ontology adoption and the VQA LOW/HIGH rollout are complete. See the
[concise history](../history/README.md); old batch counts are not current backlogs.

## Annotation reviews

- [ ] **Review the two remaining ordinary range contracts:** `ratio-relations / ratio-language`
  (one source selection, two stored rows) and `measurement-length-estimation / measure-length-estimate`
  (four selections, eight rows). Establish the assessed quantities and justified bounds before
  changing declarations or making missing ranges strict. The accepted audit has 17 advisories:
  these 15 subjects plus one selection/one row for approved multiplication overflow.
- [ ] **Resolve the two parity questions:** determine whether the supplied-total object-group
  task establishes `AdditiveCount` and `NumerationWithIntegers`. These remain unconfirmed semantic
  review candidates, not proven defects. The earlier equal-addend `Formalization` and redundant
  caption objections were resolved by separating equation writing from result completion.
- [ ] **Review quantitative activation:** a calibrated liquid-jug task and two shape-count
  construction selections were outside N1. Consider an independently justified quantitative
  condition or AngleCount/VertexCount evidence; broad MeasuringVolume/ShapeClassification Areas
  also include qualitative tasks and must not be widened solely to capture these examples.

Broader semantic completeness is an ongoing review boundary, not an unfinished consolidation
project. Existing owner contracts and tests establish claims for their reviewed domains;
structural checks and supplied-label VQA do not prove that every possible finer claim is present.
Any further repair needs a concrete counterexample and an owning contract.

## Evaluation and content

- [ ] **Benchmark VQA accuracy** on human-reviewed valid and defective controls. The completed
  pilots reused 17 previously failed images; they do not measure general accuracy or false
  acceptance. Production LOW/HIGH escalation is already implemented.
- [ ] **Fix the tiling wording** in
  [fraction-rectangle-area-view.tsx](../../src/visuals/views/fractions/fraction-rectangle-area-view.tsx):
  use “1 row gives” for a single row. The recorded mathematical proof is correct.
- [ ] **Plan held-out coverage and content diversity** as a separate, deferred change. The latest
  accepted split has 129 of 412 labels without validation samples, with no leakage. Review
  allocation, finite-domain exhaustion and intrinsically singleton tasks; extra retries or
  visual variations do not provide independent mathematical content.
- [ ] **Review deferred offset-domain expansion:** include zero results and appropriate digit-boundary
  crossings for 1.NBT.C.5 and 2.NBT.B.8, such as `99 + 10 = 109` and `100 - 100 = 0`.
  The Grade 2 starting cutoff of 900 remains an accepted approximation. The old unbounded
  direct-configuration concern is resolved by finite canonical profiles.

## Downstream classifier

- [ ] Implement and test gold-presence lens activation, exact-set supervision, absent-family
  masking and unchanged unlensed supervision in **edugraph-classify**, then measure training
  outcomes. The [classifier handoff](classifier-lenses.md) specifies the contract. Dataset-side
  catalog publication is complete; classifier adoption is outside this repository.

## Deferred design and maintenance

These are separate opportunities, not release blockers or scheduled implementation packages.

- [ ] **Target equivalence:** decide whether declarations identify shared extracted competencies
  or equivalent complete standards; reconcile TSPEC-8 and review the Grade 2/3 generic written
  addition/subtraction pair. Preserve the four declarations until that semantic decision.
  [Review evidence](../history/automated-rule-checks.md#deferred-review-intra-standard-equivalences).
- [ ] **Representation completeness:** establish how mixed object/numeral tasks justify every
  applicable representation. Requiring one NumberRepresentation member does not prove completeness.
  [Completed dependency work](../history/label-dependency-rollout.md).
- [ ] **Synthetic regression experiment:** compare declaration-derived, compatible cases with
  authored fixtures; retain unique edge cases and bug reproductions. This does not replace VQA
  or standards coverage. [Experiment context](../history/payload-family-matching.md#optional-synthetic-regression-experiment).
- [ ] **Immutable-store retention:** design reachability-based cleanup with a dry run and retention
  window for dataset shards and explorer blobs, preserving retained manifests.
- [ ] **Conditional performance improvements:** consider finer target-file ownership only if
  measured rebuild costs justify it, and field-origin provenance if it improves review.
  [Performance contract](../history/improve_performance.md#performance-contract).

## Accepted limitations

The multiplication-overflow range exception, advisory missing-range policy, three same-label
duplicate-image warning groups and the existing uncertain-VQA passing policy are retained.
The final release-recovery record has 62 rows with 65 uncertain judgments; these are accepted
judgments, not unresolved cache failures. The broader ontology roadmap belongs to the ontology
repository and is not an outstanding content-repository implementation package.

The [source-backed label-policy reference](../label-policy.html)
remains available as an explanatory aid. Historical experiments and completed corrections are
indexed under [history](../history/README.md).
