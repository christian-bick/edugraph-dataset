# Completed content and ontology corrections

Status: complete. This summary replaces the completed content-review plans through
2026-12-01. Detailed examples, intermediate failures and verification logs remain in Git at
`81625da4c9df9909a1e213c917597fa833466823`, under their original `docs/plan/` paths.
Current reviews and deferred expansion are tracked only in the [remaining-work index](../plan/README.md).

## Ontology adoption

- The algebra preview migration adopted `ArithmeticExpression` and explicit grouping/precedence
  claims, corrected planner and checklist behavior, and made equation prompts explicit.
  Canonical generation, VQA, splits and strict cache verification passed for all 2,290 images.
- Stable ontology v0.31 replaced the organizational `Statistics` label with owner-appropriate
  `StatisticalVariable` or `FrequencyDistribution`. The migration and a solution-color repair
  passed local release-readiness checks for all 2,292 images. This is a historical checkpoint;
  the current ontology pin is documented in [v0.37 adoption](ontology-v037-adoption.md).
- The proposed arithmetic-evaluation membership for Operand, Factor and Term was **declined**.
  The accepted v0.37 rollback retained their general expression roles and allowed formal
  companions in the dataset activation boundary. It created no outstanding ontology task.

## Quantity and notation corrections

| Completed correction | Result |
| --- | --- |
| Numeral-system ownership | Counting producers supply quantities; views supply `Base10` and `ArabicNumerals` when notation or a required written response supports them. Object-only tasks no longer inherit numeral claims. |
| Clock semantics | The adopted `MeasuringTime` definition covers times of day, dates and durations; all 58 affected samples accepted the label. |
| Clock minutes and graph quantities | `MultiplesOf5` replaced inappropriate `StepsOf5` quantity claims. Picture graphs use parity/multiples for quantities; bar views retain genuine axis-step claims. The earlier clock follow-up is closed. |
| Offsets and successors | Ten/hundred arithmetic offsets retain increment/decrement without sequence-position claims. Successor tasks retain their distinct sequence evidence. |
| Numeric bounds | Bounds include actual operands and required results, including hidden results; smaller adjustment operands receive no exemption. Canonical profiles subsequently replaced the old unbounded direct-configuration limitation. |
| Count-out supply | A separate producer bounds the containing collection as well as the requested count and permits equal requested/available counts. |
| Operand cardinality | Counts describe operand occurrences across the assessed expression, including nested operations; repeated values remain separate occurrences. The 732 required rechecks left no rejected operand label. |

The subsequent shared range migration is complete; see the
[canonical range record](canonical-range-rollout.md). Broader offset result domains are a
separate deferred content choice, not an unfinished bounds repair.

## Learner-task corrections

| Completed correction | Result |
| --- | --- |
| Shape classification | Shape sorting uses view-owned `ShapeRecognition`, replacing physical-manipulation `ShapeProperties`. |
| Category ordering | Complete ascending/descending order has its own task; least/most selection remains a separately authored supporting subskill. |
| Property and hundreds-bundle tasks | Completion and explanation have separate views and appropriate Abilities; completion no longer implies procedural understanding. |
| Whole-tens subtraction | Targets use `Subtraction` with `PlaceValue`; identifiable partitioning remains supported elsewhere. Model, written-method and explanation tasks are preserved. |
| Spatial construction | Drawing an arrangement uses `SpatialGeneration`; selection/prediction remains available with `SpatialImagination`. |
| Whole from shares | The four affected fraction targets use `ConceptualThinking`; their task and images are preserved. |
| Environmental shapes | Fixed realistic object assets replaced ambiguous illustrations without changing labels or mathematical content. The [asset prompts](environmental-object-image-prompts.json) preserve provenance. |
| Mediated comparison | Transitive length comparison uses `LogicalInference`, and solutions retain the requested longer/shorter question. |

## Equation corrections

Equation judgment uses the appropriate classification Ability. Its displayed `claimedAnswer`
is now canonical generator data and therefore participates in task identity; the old review of
a claim chosen only from the render seed is closed. Exhaustive domain and projection tests
cover true and false claims.

The later annotation audit removed `Equation` from tasks that only calculate or invert an
operation in equation notation. Views retain it when learners judge, construct or interpret
the relation itself. Equal-addend result completion and whole-equation writing were separated;
the old `Formalization` and repeated-addition-banner review candidates are superseded.

## CCSS implementation

The Grade 6 implementation packages are complete. All CCSS target files, Kindergarten through
Grade 6, export empty implementation and ontology TODO arrays; both backlog commands confirm
zero entries. The old 192-permutation / 28-package Grade 6 queue is closed.

## Verification

Each correction was verified in its affected source and canonical artifact scope, with target,
matching, replay, image and cache preservation recorded in the original plans. These checkpoints
are historical evidence, not current dataset counts or release blockers.

The September ontology-VQA repair series ended with zero active failures across 1,968 images.
The [findings record](ontology-v029-vqa-findings.json) retains 75 resolved historical findings:
55 passing revalidations and 20 retired identities with corrected passing replacements.
The [VQA rollout](vqa-evaluation.md) records the independent evaluator experiments and completed
LOW/HIGH implementation. Later numeric annotation consolidation has its own acceptance record.
