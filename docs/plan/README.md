# Remaining work

Reviewed against source and the latest accepted records on **2026-12-02**.
`show:imp-todos` and `show:ont-todos` report **zero CCSS implementation and ontology TODOs**,
including Grade 6. Numeric-scope consolidation, the remaining parity and ordinary-range reviews,
immutable-store retention, ontology adoption and the VQA LOW/HIGH rollout are implemented. See the
[concise history](../history/README.md); old batch counts are not current backlogs.

## Fraction annotation repair

- [ ] **Complete fraction number-kind annotations:** follow the
  [fraction completeness plan](fraction-label-completeness.md). The December 3 review confirmed
  denominator omissions in seven generator owners and identified seven further audit candidates.
  Start with number-line profiles, then repair related owners, validate affected artifacts and
  prepare a corrected dataset revision. Implementation has not started; this is a concrete
  follow-up to the completed consolidation, separate from coverage expansion.

## Half-time harness review

- [ ] **Decide on the half-time review suggestions:** read the
      [interim review](half-time-review/README.md) of the generation harness and choose which
      of its ranked suggestions to schedule.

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
