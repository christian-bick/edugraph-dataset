# Optional label lenses and dataset consolidation

Decision date: 2026-11-30; implementation checkpoint: 2026-12-01. The graph reconstruction and
formal-companion coverage boundary are complete. Shared optional-lens enforcement and final
annotation projection and 59 measurement-label repairs are implemented and pushed. Canonical
regeneration, replay, source/stored annotation checks, exact passing VQA cache coverage and local
union/index verification pass for the annotation migration `f2082559…` and the subsequent
six-image table-header repair `bc452675…`. The
[scoped migration checkpoint](#scoped-artifact-migration--2026-12-01) and
[header repair](#measurement-table-header-repair--2026-12-01) record the evidence and limitations. The approved broader quantity-contract and weighted-profile
repairs now pass [final local artifact acceptance](#corrected-quantity-contract-artifact--2026-12-01)
for generation `2cc4bbf7…`, including VQA, exact cache coverage and local exports. The frozen
comparison baseline is `bc452675…`. The first replacement `fe4086…` was rejected during image
and task-admission checks; intermediate `ded3b468…` prompted a visible prism-instruction repair. The
[Area-entry decisions](area-lens-entry-review.md#canonical-regeneration-checkpoint--2026-12-01)
record the implemented coverage entries and profile repairs. The initial two VQA failures prompted
committed display and operand-ownership repairs; their acceptance remains recorded as a historical
checkpoint. The subsequent [zero-bound repair and generation-order correction](area-lens-entry-review.md#zero-bound-repair-and-generation-order-recovery)
passed final canonical acceptance under the previous policy for generation `d81b96f6…`: all 4,884 images, the full 10,271-test
suite, replay, exact cache coverage and local union/asset validation. Only three Solution images
change, preserving the authored task and all annotations. The recorded range, uncertainty and
held-out coverage limitations remain; this is not a publication or an exhaustive semantic audit.

An annotated lens promises a complete, correct and maximally specific set of labels for that
family. An absent lens supplies no supervision. Dataset coverage rules require particular lenses
where they matter most, while allowing justified annotations in other domains.

Implement this first in `edugraph-content`, reusing its existing label-driven generation,
resolver profiles and mathematical guarantees. Follow with training and evaluation changes in
`edugraph-classify`. The public dataset row format can remain unchanged.

This decision supersedes the applicability-state and domain-prohibition proposals in the
[numeric resolution review](numeric-resolution-and-label-policy-review.html). That review's graph
still describes the current implementation. Historical acceptance records describe their original
policy and remain unchanged.

## Prerequisite Equation annotation review

Before narrowing activation, correct incidental `Area.Equation` claims under
[SPEC-11](../spec-general.md#spec-11--area-changes-task-nature-scope-changes-task-context).
The [Equation audit](equation-annotation-audit.md) records the target/view corrections and a
fresh coverage comparison. Keep genuinely required equation representation as a Scope, and
retain Equation where equality interpretation, equation construction or relational reasoning
is part of the competency. Assess the remaining mixed-domain cases after those corrections;
the accepted formal-companion rule is recorded in the final section below.

## First stage: original policy reconstruction (completed)

The first implementation stage preserves current behavior while expressing dependencies through
ontology entity nodes and relation nodes. All inputs to one relation are required together.
Alternative relations express OR, so `A -> R1 -> B` and `C, D -> R2 -> B` require B when
`A OR (C AND D)` holds. Cycles and self-dependencies are allowed. Evaluation reads the supplied
annotation snapshot; a missing requirement never becomes an invented annotation.

Keep global activation, exclusions and enforcement settings in a separate reviewable declaration.
Preserve the current Arithmetic, Intuitive Mathematics and Formal Mathematics boundary, the
algebra prohibitions, conditional integer qualification, and advisory range/selection omissions.
The illustrative `ArithmeticOperations -> OperandCardinality` rule is a possible later policy
change and is not added during reconstruction.

Graph endpoints refer to ontology entities. An output selector may accept alternatives, such as
ProperFractions or ImproperFractions, without requiring both. Existing diagnostic names remain
stable for audit comparisons. Generate the HTML graph and policy tables from the declarations so
the review cannot silently diverge from enforcement.

The focused ontology source changes introduce `WritingNumbers` under Intuitive Mathematics,
with `DigitNotation`, `IntegerNotation` and `NumberNameNotation` as constituents. Their existing
specializations of `NumberNotation` retain Formal Mathematics ancestry. `NumberNotation` keeps
its broader formal role. Operand-digit role groups become organizational while concrete
digit-count specializations remain requestable. The user chose the separate ontology branch
`codex/numeric-label-structure`, based on released 0.33.0 and excluding the unpublished progression
work. The [stable v0.34.0 adoption](../history/ontology-v034-adoption.md) pinned the released
package and replaces the local width list with the `OperandDigitCount` structural selector.

The earlier 0.33.0 counterfactual attached all of `NumberNotation` to Intuitive Mathematics.
That broader alternative would recover eleven Areas under a two-root policy while still
excluding 54 currently eligible Area descriptors. The final source change uses the narrower
`WritingNumbers` group. Keep the three-root activation policy and review domain changes
independently.

Before changing the evaluator, capture the current source and stored annotation audit. Compare
contexts, triggers, assessments, conflicts and their evidence after reconstruction. Track policy
and source identity changes separately from behavior. The local stored snapshot may predate the
accepted dataset and must be identified explicitly in that comparison.

### Reconstruction verification

The entity graph contains 15 relation alternatives under the six existing obligation IDs.
The separate activation policy retains the three existing conflicts, two exclusions and current
advisory gates. The compiler uses the existing evaluator and preserves its diagnostic output.

The before/after CCSS audit matches in every field except the expected policy hash change.
This covers 4,843 current source selections and 2,918 stored samples, or 7,761 subjects, including
their labels, context, evidence, assessments, conflicts, findings and matching coverage. The stored
snapshot is `b73ff2111380a3f86594a79b9b6087a6f9e7d288a2459721b9b5985502916cb2`; it predates the
separately accepted 4,870-image snapshot. This comparison proves migration parity and does not
constitute a new dataset release or acceptance. Detailed reports are under
`temp/label-graph-parity/before/`, `after/` and `comparison.json`.

The frozen prior policy also matches a 6,148-case captured evaluator corpus. Scoped tests cover
the compiler, evaluator, enforcement and inspection with 100% line coverage. Review serialization,
escaping and source-drift checks pass. Browser checks exercise all six rule views, fifteen
relations, cycles, alternative selectors, local links, unclipped cards, three viewport widths and
light/dark rendering. Type, generator/view, CCSS target and documentation checks pass.

The isolated ontology branch passes its complete Docker build, including ontology/documentation
checks, TypeScript and package-consumer tests, Python lint/type checks and 49 Python tests. Its
root-based width selection contains exactly the 18 descriptors accepted by the reconstruction's
explicit width list.
The original progression checkout's files and Git state were restored to the captured baseline.
At this reconstruction checkpoint, the dataset had not adopted the prepared ontology package.

The full dataset coverage suite passes 10,097 tests across 1,079 files, followed by every generator
coverage threshold, in 497.34 seconds. The first sandboxed attempt encountered temporary-path and
symlink restrictions in unrelated test fixtures and was stopped. All 23 tests in those affected
files pass outside the Windows app sandbox, where the complete successful suite was then run.
The complete log is `temp/label-graph-parity/test-coverage-unsandboxed.log`. No generator, view,
target annotation, stored dataset or ontology dependency pin was changed by this reconstruction.

## Agreed behavior

1. **Reference presence activates supervision.** Any annotation from a defined lens means its
   entire canonical label set has been supplied. Activation comes from the reference annotation,
   never from the model's predictions.
2. **An active lens is judged completely.** Missing, extra, incorrect and unnecessarily broad
   predictions are errors. A specialization ancestor alongside its more-specific label is extra.
3. **An absent lens is unassessed.** It supplies neither positive nor negative feedback for that
   family. Dataset validation can still reject that absence when a coverage rule requires it.
4. **Precision follows the exercise.** Use the most specific justified descriptor. A broader
   descriptor remains valid when no finer descriptor expresses the evidence. Organizational
   nodes do not become labels. A lens may legitimately require several labels.
5. **Coverage and validity have separate roles.** Domain rules say where annotation is mandatory.
   They do not forbid a truthful lens elsewhere. Every supplied annotation must satisfy its
   family's contract, regardless of domain.
6. **Inference remains independently configurable.** The model can generally attempt labels from
   all lenses. The application can filter its output to requested lenses without reproducing the
   dataset's coverage policy or requiring a separate domain-classification pass.

There is no new per-row `reviewed_lenses` field in this design. Presence is sufficient once the
family definitions and annotation guarantees satisfy the contract. An incomplete annotation
within a present family is a dataset defect, not a second meaning of presence.

## Examples

| Exercise and lens | Annotation or prediction before correction | Expected result |
|---|---|---|
| `4 + 5 + 6`, operand count | `OperandCardinality` | `ThreeOperands`. The exact count is known. |
| The same exercise | `OperandCardinality` and `ThreeOperands` | Only `ThreeOperands`. The ancestor adds no independent claim. |
| An exercise containing only proper fractions, fraction classification | `FractionNumbers` and `ProperFractions` | `ProperFractions` for that specialization chain. Preserve other independent claims. |
| A task involving both proper and improper fractions | Both classifications | Preserve both when the task warrants them. Completeness does not mean exactly one label. |
| A geometry example with no annotated range lens | The model emits a range label | No range feedback on this example. The inference filter can retain or hide that prediction. |
| A reviewed algebra example with a justified complete range annotation | Current policy rejects it because of its Area | Accept the annotation and supervise the entire range lens. The quantity interpretation must be established first. |

For range, a complete set can contain a canonical upper bound and a strongest applicable
positive lower bound. The existing correlated profiles already express this. Retain the current
quantity contracts and witness checks rather than deriving ranges from every printed number.
Unknown variables, unbounded domains and infinities need worked examples before extending those
contracts to new algebra or analysis tasks.

## Revalidation of existing protection

The dependency graph's presence check is only one layer. It is not evidence that the dataset
lacks precision or completeness guarantees.

| Existing mechanism | What it already guarantees | Planned treatment |
|---|---|---|
| [Canonical range profiles](../../src/lib/canonical-range-labels.ts) and [numeric witnesses](../../src/lib/canonical-numeric-range.ts) | Correlated bounds are selected before generation. Witnesses check tightness, including the strongest applicable lower bound. [Tests](../../src/lib/canonical-numeric-range.test.ts) reject loose bounds and missing lower claims. | Reuse these contracts and tests. No duplicate universal range validator. |
| [Schema choices](../../src/lib/schema-choices.ts), [planned resolution](../../src/lib/planned-generation.ts) and [configuration inference](../../src/lib/inferred-labels.ts) | Admitted choices determine configuration and labels. Inference is constrained to declared outputs from the owning configuration. | Preserve selection, ownership and replay guarantees. |
| [Static ownership checks](../../src/lib/spec-ownership.ts) | Reject redundant invariant labels, invariant/schema overlap and overlapping ownership across a pair. | Keep these checks. Address the narrower final-assembly gap below. |
| [Finalized draw checks](../../src/lib/generation-orchestration.ts) | Enforce target coverage and the current dependency policy. | Reuse their shared entry points for the revised policy. |
| [VQA policy](../../src/lib/vqa-policy.ts) and [global checklist](../../src/visuals/views/checklist.md) | Judge supplied labels against the visible exercise and required mathematics. | Retain as empirical evidence. Passing supplied-label checks does not prove that no finer label was omitted. |

Semantic completeness remains grounded in the owning mathematical contract and its tests. A
generic label-set evaluator cannot discover every fact about an arbitrary exercise. Add checks
only for demonstrated gaps that the existing mechanisms do not cover.

### Confirmed final assembly gap

The current [fraction task bundles](../../src/generators/fraction/fraction-arithmetic/spec.ts)
explicitly select `FractionNumbers` with `ProperFractions`. Rebuilding a compatibility plan from
current source and resolving the cached selection reproduces both labels. The fresh plan hash
matches the cached plan hash. Module eligibility, ownership, target coverage and dependency
coverage checks all pass.

This combination lives inside one schema field. The documented redundancy check in
[SPEC-2](../spec-general.md#spec-2--declare-the-most-specific-label-that-is-still-true-and-never-its-ancestors)
covers invariant `generalLabels`. Final assembly currently removes exact duplicates and sorts;
it does not remove co-selected specialization ancestors.

The broad label also participates in exact task routing. Removing it before resolution can
select a different mathematical task. The proposed repair therefore consolidates final annotation
assembly after configuration and inference resolution, preserving internal selections and replay
receipts. This finding supports a focused output repair, not a general claim that the annotation
strategy is unreliable.

## Dataset implementation plan

### 1 Define lenses and consolidate the rules

Create one versioned family definition used by activation, audits and final annotation checks,
with a reusable representation for the classifier. Review every supported member against pinned
ontology `0.37.0` and record how canonical completeness is established by existing contracts.

Do not equate every dependency-graph facet with a training lens. `numeric`,
`positionalRepresentation`, `fraction` and `decimal` currently serve as trigger selectors.
Operand-digit descriptors have distinct smallest/largest/dividend/divisor roles. Annotating one
role must not imply that unrelated roles were annotated. Number-kind and representation labels
can coexist, so their membership and completeness need an explicit mapping. Range is a composite
lens with correlated upper/lower claims. Preserve legitimate mixed fraction and numeral claims.

Consolidate the shared policy in a new rule in [spec-general.md](../spec-general.md), using the
next unused stable rule ID and its Audit entry. Link existing specificity, resolver and inference
rules to it. Keep task quantity semantics in the generator reference. Update
[label architecture](../label-architecture.md), [DOCS.md](../../DOCS.md), documentation indexes and
the HTML review to distinguish required coverage from optional annotation. Avoid parallel copies
of the same rule in plans, architecture prose and validators.

### 2 Separate required coverage from supplied annotation checks

Refactor the existing [policy](../../src/validation/label-dependencies.ts),
[evaluator](../../src/lib/label-dependencies.ts) and
[coverage gate](../../src/lib/label-dependency-coverage.ts) around those two responsibilities.

| Situation | Required behavior |
|---|---|
| Lens absent and no coverage obligation | Unassessed. Do not infer a negative label. |
| Lens absent and coverage obligation applies | Report or fail according to that obligation's enforcement status. |
| Lens present in any domain | Apply its canonical annotation contract and applicable contradiction checks. |
| Existing algebra exclusion context | Range/sign/zero may be absent under their coverage exemptions. Their presence is no longer a policy violation. |
| Variable-role context outside that algebra condition | Range may be absent. Other existing coverage obligations continue to apply. A supplied range is no longer a policy violation. |

Convert `LD-ALGEBRA-POLARITY-01` and `LD-ALGEBRA-RANGE-01` from prohibitions into coverage
exemptions. Simply deleting them would accidentally require these lenses in some algebra tasks
that remain inside the ordinary Area allowlist.

The approved [Area entry alternatives](area-lens-entry-review.md) now extend the existing six
coverage obligations. Preserve those entries and their Area qualifications during the optional-lens
implementation. Run explicit contradiction checks even outside that coverage scope. Retain
selection omissions as advisory because inference can complete annotations later. Keep missing
range coverage advisory during the transition, and inventory the remaining justified exceptions
before promoting it to a mandatory gate. This transitional advisory status does not excuse an
incorrect or incomplete range lens that is supplied.

### 3 Consolidate final label determination

Introduce one shared final-annotation operation after generator/view configuration and inference
have resolved. It will combine labels, remove exact duplicates, omit a strict specialization
ancestor when a supplied descendant already expresses its claim, and produce a stable order.
Reuse existing ontology ancestry helpers. Structural ancestry alone must never remove a label.

Keep raw resolver bindings and replay receipts intact. Do not add descendants, choose mathematical
facts, resolve contradictions or invent missing annotations in this operation. The existing
owning profiles and mathematical witnesses remain responsible for those decisions.

Use the same finalized set in direct and planned generation, target-coverage checks, dependency
checks, source audits, dataset rows, VQA identities and public export. Add a final-set assertion
that catches bypasses and noncanonical stored annotations. Audit actual outputs before changing
specific generators. Repair family contracts only where that audit demonstrates a gap.

### 4 Verify source and accept the regenerated dataset

Record a baseline for current source and identify the immutable stored dataset separately.
Cached VQA records and stale local outputs must not be counted as a current dataset acceptance.

Verification must demonstrate the following.

- Three operands produce the exact descriptor. Redundant final ancestors disappear while
  independent and legitimate multi-label claims remain.
- The fraction example keeps its task, configuration, replay selection and mathematical output
  after final annotation projection. Test direct and planned paths against the same contract.
- Existing range witness tests continue to prove tightness. Role-specific digit activation does
  not activate unrelated operand roles.
- Absent optional lenses pass. Missing mandatory lenses fail under the applicable gate. Supplied
  algebra and geometry lenses are permitted when justified. Contradictions fail in every domain.
- Generation, static selection reports, audits, stored dataset validation and merge/export agree
  on the same family membership and finalized labels. Policy identities invalidate stale checks.

Run focused unit tests, `npm run test:coverage`, type checks, generator/view and standards checks,
and documentation checks. Review old/new audit findings and matching coverage before canonical
regeneration. Rebuild the dependency graph when its policy or annotation machinery changes.
Run affected generation, VQA, strict dataset/image validation, split/churn review and union merge
through the existing pipeline. Report source acceptance and dataset acceptance separately.
Reduced report counts caused solely by changed coverage rules are policy changes, not repaired
annotations.

## Optional-lens source implementation checkpoint

Baseline source is `3e241ddd`; the separately accepted stored generation is
`d81b96f629309e85eca70f998973dba0fe03283150c009a75a137ff6e0472bbf`. Immutable rows, images,
matching plans and the 4,970-selection source audit are captured under
`temp/optional-lens-consolidation/`. That dataset has not yet been accepted under the new policy.

The shared source implementation now provides:

- A versioned catalog of twelve disjoint lenses and 101 eligible ontology-0.37.0 members,
  with portable membership, policy identity and presence-derived active lens IDs.
- The existing mandatory-coverage boundary and Area entries, with the two algebra prohibitions
  converted into coverage exemptions. Explicit contradictions are checked in every domain.
- One final annotation projection after configuration and inference, plus assertions at stored,
  audit and export boundaries. Raw routing selections, configurations and replay remain separate.
  Operational `resolved_areas` provenance preserves explicitly resolved Areas for activation; it
  does not add fields to public training rows or replay receipts. The baseline has no inferred
  Area outputs or removed raw Area ancestors, so legacy recovery loses no current Area claims.
- [SPEC-13](../spec-general.md#spec-13--an-annotated-lens-is-complete-and-precise-coverage-only-requires-its-presence)
  as the common authoring contract, with the current graph and lens membership shown in the
  [HTML review](numeric-resolution-and-label-policy-review.html).

The baseline projection removes 221 redundant ancestor occurrences in 211 of 4,884 rows.
Examples include `VolumeMeasurement + LiquidVolumes` and `FractionNumbers + ProperFractions`.
Their expected repair is annotation-only; equality of pixels, mathematics, seeds, choices and
routes must still be verified through canonical regeneration. The pipeline identity changes so
an authoritative rebuild cannot silently retain pre-consolidation annotations.

The semantic audit also found missing `MixedNumbers` claims in 59 measurement examples.
Existing invariant quantity and rendering contracts justify configuration inference without
changing task selection or mathematical draws. These repairs are a separate source slice.
They do not establish exhaustive closure of every number-kind refinement.

Thirty-five geometry examples expose a further quantity-ownership issue: a formula and a unit-grid
construction can share mathematical data but require different fraction subtype annotations.
Unknown variables do not explain these cases. The
[quantity-contract decision review](optional-lens-quantity-contract-review.md) records concrete
examples, finite candidate pools and the distinction between required evidence and hidden helper
values. That decision is now approved and the source repair is recorded below. The historical
35-row finding identifies the original gap; it is not the final regeneration blast radius.
Simply running the coverage graph globally would impose the wrong obligations.

Focused source tests cover canonicalization, exact routing and replay, independent operand roles,
optional absence, algebra exemptions, global conflicts and publication bypasses. Full-suite and
regenerated-dataset acceptance will be recorded after the scoped repairs and quantity decision.
Existing range coverage advisories remain; they do not excuse an incorrect supplied annotation.

## Scoped artifact migration — 2026-12-01

The shared optional-lens foundation and 59 independently justified measurement repairs are
implemented. This checkpoint verifies that scoped migration; it does not certify complete
semantic annotation of every active lens. At this checkpoint the quantity/profile decision
was still open; the subsequent approved implementation is recorded below.

Source slices are `c7894b7b` (catalog), `7c2f3419` (enforcement and final assembly),
`ee278ba8` (measurement claims), `5666c430` (integration regressions), and `e7953d84`
(the shared resolution boundary in standard validation). The last fix changes a checking
entry point, not generation or rendering.

Canonical generation `f2082559dbcc0d0a6e5f2eb375f3b13b561846645bb9ec03f714a4e245a8241e`
was compared with the accepted `d81b96f6…` baseline. An independent replay used the old
`3e241ddd` source, verified against its Git blobs, to establish old configurations and random
continuations before comparing the new code and stored artifacts.

| Evidence | Result |
| --- | --- |
| Physical rows | 4,884: 3,978 train and 906 validation; no additions or removals |
| Images | All 4,884 byte-identical; 161,660,486 bytes checked |
| Mathematics and selection | All configurations, content/task fingerprints, pre/post generation random states, seeds, attempts, choice receipts, prepared views and target associations unchanged |
| Final annotations | Exactly 270 changed rows: 211 existing ancestor cleanups and 59 measurement repairs, with no overlap |
| Label occurrences | 236 removals, including 15 newly redundant `FractionNumbers`, and 59 `MixedNumbers` additions |
| Area provenance | Correct explicit raw `resolved_areas` on all 4,884 operational rows; public labels and replay retain their formats |
| Matching | 1,547 targets and 2,022 routes; plan semantics, content hashes, choices and domains unchanged |
| Source provenance | Within `GenerationPlan` records, only `inputHash` changes: 26 source plans and 66 rows from the three edited measurement generators |
| Shards | All 529 replaced because operational row metadata changes |

`GenerationPlan.inputHash` identifies source/ontology inputs separately from the admissible-space
content hash. The comparison allows only the reviewed 26 exact identities and that field;
it retains strict comparisons for all plan semantics. The original failed comparison is retained
alongside the reviewed result, rather than silently treating every metadata difference as harmless.

The full coverage run passed **10,317 tests across 1,096 files** at `5666c430`; generator coverage
was 98.85% statements, 97.28% branches, 100% functions and 99.4% lines, with every threshold met.
The subsequent standard-validation integration fix passed 13 focused tests with 100% file
coverage, typechecking, and the full production `npm run check -- --spec=ccss` gate. That gate
now resolves raw selections through the same annotation boundary as generation and inspection,
including inference and explicit Area provenance; pending inference cannot establish readiness.

The final strict audit checks all 4,970 source selections and all 4,884 stored rows, with 4,468
selections and 3,880 rows inside mandatory coverage. There are no strict failures, conflicts,
invalid contexts, incomplete enumerations or pending/invalid inference outcomes. The same six
source and eleven stored missing-range advisories remain. Semantic completeness still relies
on the mathematical and projection contracts under SPEC-13.

The read-only image audit passes with the same three known warning groups. Local union export
and asset-index validation pass: 1,547 label sets and 4,922 references to 4,884 images.
Independent comparison verifies all public rows contain only `file_name`, `labels` and
`solution`, with canonical labels/modes, exact index schemas and byte-identical exported images.
The verification index uses source revision `e7953d84`; it is not a published dataset revision.
These are local artifacts, not an external publication. All 2,022 matching tuples have training
evidence; held-out coverage still misses 70 allocated tuples, 180 views and 132 labels.

Gemini VQA and the subsequent strict cache audit pass for **all 4,884 rows**, with no failed,
uncovered, malformed, missing, stale or obsolete entries. The final cache contains 4,882 unique
keys: 270 new annotation identities and 4,612 unchanged reused decisions, covering 4,614 rows.
All 270 obsolete keys were removed; the two legitimate shared-key pairs remain unchanged.
The refresh completed 19 reviews before a concurrency restart and reused them on resume;
these figures count final cache identities, not API requests.

Of the 270 refreshed decisions, 262 pass at LOW and eight at HIGH after LOW rejection.
All 59 `MixedNumbers` repairs pass, with no uncertainty on that added label. Across the complete
dataset, 4,746 rows pass at LOW and 138 at HIGH; 67 images retain 71 uncertain label judgments
under the existing passing policy (previously 68 images/72 judgments). Three refreshed rows
retain uncertain judgments: `ThreeOperands`, `DataTable` and `SingleDigitLargestOperand`.
Only the `DataTable` judgment changed from defendable to uncertain. Review confirmed a
pre-existing rendering defect: the measurement table has no column headings, although the
ontology requires them. This affects six train images across three targets; the separate
[rendering repair below](#measurement-table-header-repair--2026-12-01) resolves it. The `SingleDigitLargestOperand` concern is not supported by its
example: in `2 × 1.3`, the largest operand is `2`. The conversion task retains a task-versus-step
interpretation uncertainty. VQA is evidence about supplied labels, not a proof of semantic
completeness.

At this historical checkpoint the unresolved quantity-contract review covered 35 geometry examples, with a broader possible
impact of 76 rows/29 routes. The 59 measurement additions are universally true, but do not close
all varying proper/improper or denominator/result claims. These remaining decisions are not
waived by structural checks or by VQA judging only the labels it is supplied.

Evidence is under `temp/optional-lens-consolidation/`: `before.json`,
`baseline-resolved-configurations.json`, `canonical-regeneration-comparison-initial.json`,
`expected-plan-input-hash-changes.json`, `canonical-regeneration-comparison.json`,
`full-coverage-final.log`, `full-check-final.log`, `final-independent-audit-summary.json`,
`final-image-audit.log`, `final-label-audit/audit.json`, `final-asset-index-validation.log`,
`final-public-export-audit.json`, `vqa-cache-preflight.json`, `vqa-report.md`,
`final-cache-audit.log`, and `final-vqa-cache-audit.json`.
The committed record preserves the conclusions; temporary reports are local verification evidence.

## Measurement-table header repair — 2026-12-01

The uncertainty review exposed a concrete pre-existing mismatch with `DataTable`: the owning
view arranged measurements in columns but did not identify those columns with headings.
Commit `57129900` adds **Object | Ruler | Length (unit)** and updates the view checklist.
Question mode still leaves the measurement fields unresolved; Solution mode records exact values.
No mathematical generator, configuration, target, annotation or activation rule changes.

Canonical affected generation
`bc452675d03bfe114ae72db3b92894a71f0d435207cd2f909cb4484ad534e485`
replaces exactly six train images across three targets. All 4,884 operational rows and the entire
matching/plan index remain equal to `f2082559…`; the other 4,878 images remain byte-identical.
Six replays preserve configurations, math, task fingerprints, receipts and both random-state
continuations. One shard changes and 528 are reused. The smaller generation manifest reflects
execution bookkeeping and pruning five unchanged checklist source nodes with no dependents;
no executable or validation node is removed.

Typechecking and all nine existing measurement-rendering tests pass. The full production
`npm run check -- --spec=ccss` gate passes again, retaining the same 17 range advisories and
held-out coverage limitations. Visual inspection confirms readable unit headings in centimeter
and fractional-inch Question and Solution examples. No new full-suite run was needed for this
small rendering change; the preceding full-suite result is recorded in the migration checkpoint.

All six refreshed VQA decisions pass at LOW, with `DataTable` defendable and no uncertain labels.
Exactly six obsolete cache identities are replaced; all 4,876 reused records remain unchanged.
The strict cache audit covers all 4,884 rows with 4,882 unique keys and no failing, missing, stale,
malformed or duplicate entries. The remaining **66 images / 70 uncertain judgments** retain the
existing passing policy and are outside the repaired six. Local union/index verification passes
again with 1,547 label sets and 4,922 references; its `57129900` index revision is a local source
verification marker, not a published dataset revision.

Evidence is under `temp/measurement-table-headings/`: `before.json`,
`after-generation-comparison.json`, `after-cache-comparison.json`, `vqa-report.md`,
`production-check.log`, `cache-audit.log`, and `asset-index-validation.log`.
The canonical generation log is `temp/measurement-table-headings-generation.log`.
The broader quantity/profile repair was approved afterward; its source checkpoint follows.

## Quantity-contract source checkpoint — 2026-12-01

The user approved the full original repair, including producer/payload changes and mathematical
profiles. No geometry exemption or lens split was introduced. The accepted activation policy,
twelve lens definitions and ontology pin `0.37.0` remain unchanged.

The [implementation record](optional-lens-quantity-contract-review.md#source-implementation-checkpoint--2026-12-01)
contains the before/after quantity examples and detailed preservation evidence. Shared explicit
number quantities determine complete claims before generation. Coordinates and prisms partition
their native domains; rectangles now have separate side-product, lattice-product and tiling-proof
producers and payload contracts. Measurement data and arithmetic receive complete profiles, and
extrema receive complete invariant claims. This supersedes the earlier bounded `MixedNumbers`
fallback rather than treating those 59 additions as full number-kind closure.

For example, the prism formula `9/4 × 1 = 9/4` now declares improper quarters and an integer;
hidden unit cubes add no proper-fraction claim. Quarter-step measurements with required result
`2 − 1¼ = ¾` require the non-unit result claim alongside mixed observations. Written `2/6`
retains its sixth denominator, while measurement glyphs follow their own reduced notation.

The initial source audit reported 1,547 unchanged target sets and 2,022 → 2,030 routes, with
55 retained affected coarse laws unchanged. Its description of all eight new routes as truthful
was incorrect. Visual and native-domain review found six unsupported common-denominator
routes: two pre-existing grade-four word-problem routes and four newly exposed routes. Four
new unlike-denominator routes remain justified. The corrected source audit verifies **2,024
routes**, all **1,547 unchanged target sets** still covered, and **53 retained/rekeyed affected
coarse laws unchanged** within absolute tolerance `1e-12`. Relative to the accepted baseline,
two unsupported old routes are removed and four valid routes added; rectangle rekeys preserve
their route count. This supersedes the earlier source comparison; final artifact verification follows below.
Unchanged unweighted plans also retain exact receipts and entropy behavior: all 4,884 baseline
plans/receipts validate, with 9,945 selection comparisons over 1,989 unique plans.

Weighted partition masses preserve native support and probabilities, including equivalent-value
multiplicity. They do not promise unchanged seeds, task instances or images for changed profiles.
Those profiles and the new producer identities intentionally require new plans, receipts and draws.
The old immutable generation is retained as comparison evidence.

The first regeneration produced 4,902 images in `fe4086…`; it is **rejected provisional output**,
even though the local pointer advanced and deterministic replay passed. Two acceptance findings
required the following corrections:

- A byte-identical beaker histogram Question crossed train and validation because permutations
  of indistinguishable observations had distinct raw fingerprints. Commit `736a4cc0`, now pushed,
  canonicalizes only that owner's observation multiset for content/task identity. It preserves
  native generation, rendering order, multiplicities and RNG behavior; a scoped identity version
  invalidates the pair. Independent identity/manifest regressions pass.
- Fixed-denominator labels inherited `CommonDenominator` and admitted operations such as
  `1½ + 1¾` to a common-denominator target. Extrema tasks such as `1⅛ + 3` likewise do not
  establish a relation between two fractional operands. Explicit target relation requests now
  need an invariant assessed-operand witness, independently of truthful global number labels.
  The repaired source rejects all six unsupported routes; the exact matching audit above
  verifies their absence.

The [acceptance findings](optional-lens-quantity-contract-review.md#acceptance-findings-and-corrections)
record the concrete examples and scope. No activation, lens membership or ontology change is
required. Intermediate `ded3b468…` passed offline checks, but a completed HIGH VQA review
found that the intended cube-face proof was not explicitly requested. Commit `9d1b5b76` makes
that step observable in the shared fractional packing instructions and three leaf checklists.
Exactly six images and twelve cache contexts change, with all labels, mathematics, profiles,
plans/receipts and matching preserved. Final `2cc4bbf7…` passes every acceptance gate below.

Local evidence: `temp/quantity-profile-repair/before.json`,
`production-matching-coarse-law.md`, `production-matching-coarse-law.json`,
`initial-2030-production-matching-coarse-law.json`, `initial-fe4086-replay-acceptance.json`,
`initial-fe4086-split-image-blocker.json`, `assessed-relation-admission-before.json`, `identity-independent-review.json`, and
`visual-review/visual-review-report.json`.

## Corrected quantity-contract artifact — 2026-12-01

Final canonical generation `2cc4bbf71f124ea3d396cd41a59dddffe3c4cc84436c7b6f3edd62119401f704`
is **accepted locally**: 4,884 images (3,982 train, 902 validation), complete independent replay,
exact required-number claims for all 142 repaired contracts, and passing VQA/cache and export
checks. All 4,742 unaffected rows preserve labels, mathematics, seeds, prepared views and image
bytes; only reviewed source-plan provenance refreshes are permitted. All 1,547 target sets remain
covered by 2,024 routes and 4,922 semantic references, with no unapproved reference losses.

The full suite passes **10,468 tests in 1,112 files** and generator coverage thresholds before
the final view-only instruction repair; the repair then passes **39 focused tests**, typecheck
and final production checks. Those checks cover 5,409 source selections and 4,884 stored samples
with zero strict failures and the 17 existing range advisories. Image/split audits find zero image
conflicts, cross-split leaks or within-split native-task redundancies; the three original same-split
image warning groups remain. Local union/index validation covers all 1,547 label sets and 4,922
references using source marker `9d1b5b76`; no dataset release is published.

The final visual review covers **54 unique images**, including every changed acceptance-repair
image and both modes of all four new UnlikeDenominators routes. The six prism images now clearly
require cube-face area followed by face-area-times-edge volume, preserving hidden Question answers
and correct Solution equations. All six unsupported route/owner pairs are absent. The
[detailed verification record](optional-lens-quantity-contract-review.md#corrected-artifact-verification--2026-12-01)
reports intentional row/draw/label/image changes and the remaining minor text issue.

VQA and the strict offline audit pass for **all 4,884 rows** with zero uncovered, failing, pending,
stale, malformed, missing or duplicate cache entries. There are **4,882 unique records**: 125 new
keys replace 125 obsolete baseline keys and 4,757 keys are reused with every evaluation, review
stage and timestamp unchanged. All 125 new records pass (121 LOW, four HIGH), and all **1,349 new
label judgments are defendable**. The twelve final instruction contexts pass ten LOW/two HIGH.
The existing **66 uncertain rows / 70 judgments** remain unchanged reused evidence under the
existing passing policy. These checks do not establish complete semantic correctness of every
active lens outside the repaired contracts or eliminate held-out coverage gaps: 129 of the current
412 labels have no validation samples.

## Release handoff

The dataset implementation and final `2cc4bbf7…` artifact are accepted locally as recorded above.
Publication uses the normal release workflow to publish and verify its tag, Hugging Face dataset,
GitHub Release assets and explorer deployment. This local acceptance record, local index markers
and passing catalog validation do not themselves establish publication; the matching GitHub Release
and its workflow record the published state.

The downstream handoff is one `label-lenses.json` file, generated and validated from the clean
release checkout after union merge. It is published at the Hugging Face dataset root and attached
with identical bytes to the matching GitHub Release. Its immutable `dataset.revision` identifies
the dataset; `source.sha` identifies the implementation; exact locked ontology provenance and
`lens_policy_hash` bind the resolved family semantics. Schema version 1 wraps catalog version 1,
with twelve disjoint lenses, full-IRI roots/members and explicit conflicts. This adds no public
per-row field and does not change generator selection, annotations, replay or image identities.
The [export and validation commands](../../DOCS.md#srcscriptsgenerate-label-lensests) document
CLI flags, clean-checkout requirements and fail-closed provenance checks.

Before publication, validate the exported catalog using the candidate tag and exact source SHA.
After publication, verify both copies at that tag and pin the same artifact in the classifier.
The release state must be recorded separately from the completed dataset acceptance; do not
silently give older releases the new policy.

### Failed first release and recovery — 2026-12-01

The `v0.37.0-01` release stopped at the strict committed-cache audit in
[workflow run 46744492678](https://github.com/christian-bick/edugraph-dataset/actions/runs/46744492678).
The Linux checkout found **54 missing keys and 54 stale keys**: 42 measurement-conversion
contexts and twelve contexts across the three prism packing/model views. Local validation had
hashed those four leaf checklists with CRLF line endings; Git's committed versions use LF.
Reconstructing the CRLF hashes reproduces all 54 old identities exactly, and converting those
files to LF leaves their wording unchanged. Renderer identity, dataset structure and annotation
dependency checks passed. This failure does not invalidate the earlier image or mathematical
preservation evidence, but it blocks release acceptance of the committed cache.

No destination was published: the workflow skipped Hugging Face and GitHub publication, and
independent checks found neither the Hugging Face tag nor a GitHub Release for `v0.37.0-01`.
The failed source tag is retained. Recovery uses the forward dataset revision `v0.37.0-02`.
Its publication is established by the successful normal release workflow and matching GitHub
Release, separately from the local acceptance evidence below.

Source fix `90018aee` normalizes CRLF to LF in both checklist hashing and the checklist text
submitted to VQA, covering direct file reads and prepared validation contexts. It preserves
lone carriage returns, other whitespace and all wording; the system instruction and its policy
hash are unchanged. The full suite passes **10,528 tests in 1,114 files** with coverage, and all
seven repository check stages pass.

The rebuilt canonical generation
`0cb63691166a3ebee89e31b5f2edaf39992143cdf7ef4e4af23bc9bf79b4d339` is **accepted locally**.
Only 58 non-rendering graph nodes change: four checklist sources and 54 VQA identities. No
images were rendered. An independent comparison reads all **4,884 physical images** and proves
exact preservation of their bytes and every complete operational metadata row, including raw
plans, replay receipts, prepared views, labels, seeds, attempts, mathematical fingerprints and
target associations. There are no added or removed rows.

Fresh VQA evaluates the same **54 previously approved images** against their LF contexts:
**52 pass at LOW and two at HIGH**. Their 829 label judgments comprise **819 defendable and ten
uncertain**, with no final rejected label. All ten uncertainties concern `ThreeOperands` in
conversion Question images: the combined expression uses three operands, while its separate
work steps are binary. Three of these judgments were previously defendable. The replaced
records had 15 uncertain judgments across fourteen rows; the prism replacements have no final
uncertainty. The unchanged passing policy accepts uncertainty without treating it as unanimous
label endorsement. Across the complete dataset, **62 rows contain 65 uncertain judgments**:
52 reused rows retain their 55 judgments unchanged, and the ten fresh rows contribute ten.

The independent exact cache audit passes for all **4,884 rows**, represented by **4,882 unique
records**, with zero missing, stale, malformed, duplicate or failing entries. Exactly **54 new
keys replace 54 obsolete keys**; all **4,828 reused records** retain every field, including
judgments, review histories, timestamps and representative provenance. Only the conversion and
prism cache files change. Each new record preserves image, ontology-label-context and
validation-policy identities, and its request hash matches the actual normalized prompt. No
old verdict or request hash was relabeled as a new evaluation.

The strict CLI release audit also passes **4,884/4,884 rows**, with no missing or stale keys.
Split validation passes for 3,982 train and 902 validation rows; union merge and the candidate
`v0.37.0-02` asset index pass with **1,547 label sets and 4,922 references**. The two cache files
that represent shared image keys remain byte-identical to their baseline.

The evidence is recorded in `temp/lens-release/line-ending-row-image-preservation.{md,json}`
and `temp/lens-release/line-ending-final-cache-audit.{md,json}`. The normal release workflow
repeats the release gates and owns publication; this local acceptance record does not substitute
for its successful run or the matching published GitHub Release.

## Classifier follow-up

The dataset contract is established. `edugraph-classify` should consume the exported catalog
from the selected dataset revision and normalize public short label names to its full IRIs. For
each reference annotation, derive active lens IDs from nonempty member intersections. Within
each active family, score the exact complete gold set; do not expand ancestors or accept a broad
substitute for a precise label. Mask absent families during training and evaluation, including
correct-looking predictions in those families. Keep labels outside the catalog under their
ordinary supervision; the optional-lens mask must not silently disable Areas, Abilities or other
unlensed labels. Smallest, largest, dividend and divisor widths remain separate lenses.

The dataset-side guarantee remains [SPEC-13](../spec-general.md#spec-13--an-annotated-lens-is-complete-and-precise-coverage-only-requires-its-presence).
Classifier tests must verify inactive-family masking, complete-set errors, separate role
activation and unchanged unlensed supervision. Inference may filter labels to the requested
lenses. Ordinary training on a shorter serialized label list does not itself establish the
intended absence of negative feedback; the classifier implementation must verify that behavior.

New geometry, algebra and analysis examples can then extend lens competence selectively, using
the same complete-when-present rule. They do not require exhaustive annotation across those domains.

## Historical prerequisites and remaining acceptance

N1/O1/O2 and the symbolic operand-width exemption are implemented. The
[canonical regeneration checkpoint](area-lens-entry-review.md#canonical-regeneration-checkpoint--2026-12-01)
preserves the initial offline results for 4,884 rows and complete evidence for 1,547 targets.
The [completed VQA and repair record](area-lens-entry-review.md#completed-initial-vqa-and-resulting-repairs)
distinguishes the two failed conversion images from the subsequent display fix and fraction
operand-ownership correction. The [replacement-generation checks](area-lens-entry-review.md#replacement-generation-verification)
record the historical `37722cd0…` acceptance, including its 10,261-test suite and 69 images with
uncertain label verdicts. The [subsequent zero-bound repair and ordering recovery](area-lens-entry-review.md#zero-bound-repair-and-generation-order-recovery)
retain all 4,884 rows and change only three Solution images. Final generation `d81b96f6…` passes
canonical acceptance and the full 10,271-test suite. Its 68 images with 72 uncertain judgments
retain the existing passing policy; these checks do not establish exhaustive semantic correctness.
The shared optional-lens implementation and 59 independently justified measurement repairs
are committed and pushed. The broader geometry and measurement repair is now approved and
implemented in source, as recorded in the [checkpoint above](#quantity-contract-source-checkpoint--2026-12-01).
The [quantity-contract review](optional-lens-quantity-contract-review.md) preserves the original
29-route geometry inventory and the current matching/probability comparison. Final canonical
artifact acceptance is complete. Review range coverage exceptions independently
before making its missing-label gate strict.

## Accepted domain boundary

The [activation-domain review](activation-domain-review.md#accepted-activation-rule-and-v0370-rollback)
records the decision to require at least one arithmetic/intuitive Area while allowing formal
companions. Every Area must remain within Arithmetic, IntuitiveMathematics or FormalMathematics.
A formal-only context is outside mandatory coverage; numeric Scope labels alone cannot activate it.

Ontology v0.37.0 restores v0.35.0 structure. ArithmeticExpression remains in Arithmetic and decimal/
fraction notation remains under WritingNumbers. The v0.36.0 grouping/precedence links are reversed;
the proposed Operand/Factor/Term additions are declined. ArithmeticEvaluation is eligible again,
and IteratedOperation specializes it.

The activation implementation preserves current obligations, algebra prohibitions, advisory
range handling and selection enforcement. The subsequent work above separates coverage from
complete/precise validation of any supplied lens and converts those prohibitions into appropriate
coverage exemptions. The three existing AlgebraicExpression + arithmetic-operation contexts still
meet the outer gate; the shared grouping symbol alone no longer provides an arithmetic anchor.


The [historical zero-bound follow-up](area-lens-entry-review.md#historical-zero-bound-follow-up)
records the original generator/view disagreement. Its [repair](area-lens-entry-review.md#zero-bound-repair-and-generation-order-recovery)
removes an unrequested whole-number check from fraction-product Solutions while retaining the
product, models, equation and unit-bearing answer. Bounding appears in the CCSS illustrative
example, but the authored question asks only for the total. This resolves the concrete projection
discrepancy without changing labels or requiring a new coverage rule. A future bounding task
needs its own reviewed contract. The accepted repair leaves 4,881 of 4,884 images byte-identical;
the accompanying generation-order fix also passes final acceptance.
