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

Broader semantic completeness is an ongoing review boundary, not an unfinished consolidation
project. Existing owner contracts and tests establish claims for their reviewed domains;
structural checks and supplied-label VQA do not prove that every possible finer claim is present.
Any further repair needs a concrete counterexample and an owning contract.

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
supervision, absent-family masking and unchanged unlensed supervision. Dataset-side catalog
publication is complete; this repository carries the handoff, not the classifier implementation.

## Deferred design and maintenance

These are separate opportunities, not release blockers or scheduled implementation packages.

- [ ] **Target equivalence:** decide whether declarations identify shared extracted competencies
  or equivalent complete standards; reconcile TSPEC-8 and review the Grade 2/3 generic written
  addition/subtraction pair. Preserve the four declarations until that semantic decision.
  [Review evidence](../history/004-automated-authoring-contracts.md#follow-up).
- [ ] **Immutable-store retention:** design reachability-based cleanup with a dry run and retention
  window for dataset shards and explorer blobs, preserving retained manifests.

## Accepted limitations

The separate VQA accuracy benchmark is intentionally not pursued; the production LOW/HIGH
workflow is retained on the basis of practical experience.

The multiplication-overflow range exception, advisory missing-range policy, three same-label
duplicate-image warning groups and the existing uncertain-VQA passing policy are retained.
The final release-recovery record has 62 rows with 65 uncertain judgments; these are accepted
judgments, not unresolved cache failures. The broader ontology roadmap belongs to the ontology
repository and is not an outstanding content-repository implementation package.

The [source-backed label-policy reference](../label-policy.html)
remains available as an explanatory aid. Historical experiments and completed corrections are
indexed under [history](../history/README.md).
