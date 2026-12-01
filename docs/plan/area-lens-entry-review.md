# Area-based entry rules for mandatory lens coverage

Date: 2026-12-01. Status: **final canonical dataset acceptance passed, including the zero-bound repair and generation-order fix. Optional-lens consolidation remains subsequent work**.
Ontology: pinned `0.37.0`. This follows the [optional-lens decisions](optional-label-lenses.md)
and the [accepted outer activation boundary](activation-domain-review.md#accepted-activation-rule-and-v0370-rollback).
The user approved defining explicit Area entries before implementing optional-lens enforcement.
This document records the approved entry rules and their original counterfactual audit. The graph now implements them. The counterfactual and first source checkpoint remain historical; the final sections record canonical regeneration, completed acceptance checks and remaining semantic follow-ups.

## Accepted entries

Keep the outer gate unchanged: at least one resolved Area must belong to Arithmetic or
IntuitiveMathematics, and every Area must belong to Arithmetic, IntuitiveMathematics or
FormalMathematics. All Area membership below uses the pinned ontology's structural ancestry.
Existing annotation-triggered alternatives remain in place.

| Proposal | Entry condition, independent of the requested lens | Required annotation families | Integration |
| --- | --- | --- | --- |
| N1 | Any Area within **Arithmetic OR NumberSense OR WritingNumbers OR ProportionSense** | NumericSpace, NumericRange, NumericSign, NumericZero | Add four alternative relations to `LD-NUM-01`, with all four outputs on each relation. |
| O1 | Any Area within **ArithmeticOperations OR ArithmeticEvaluation** | OperandCardinality | Add two alternative relations to `LD-OPERANDS-01`. |
| O2 | An Area within **ArithmeticExpression AND** an Area within **Operand** | OperandCardinality | Add one conjunctive relation to `LD-OPERANDS-01`. |

N1/O1/O2 are review identifiers, not new normative rule IDs. Separate relation nodes express OR;
both O2 inputs enter one relation and mean AND. Reusing the existing rule IDs and identical outputs
avoids duplicate assessments when both an Area and an annotation trigger the same requirement.
No ontology hierarchy changes are needed.

The evaluator reads one annotation snapshot. Declare N1's four outputs directly: an obligation
for NumericSpace does not invent a NumericSpace label and cannot trigger another relation.
Similarly, missing operand count does not itself activate the existing digit-width rule. A later
resolved annotation containing the count is evaluated afresh.

## Boundaries that stay explicit

- **No blanket IntuitiveMathematics entry.** Spatial position, object sorting and qualitative
  comparison need not involve numerical quantities. The four N1 roots identify numerical content
  more precisely than the outer eligibility gate.
- **No blanket IntegerArithmetic-to-count edge.** Place value, rounding and zero topics need
  not present an operand expression. Numeric coverage and operand coverage are separate.
- **No bare ArithmeticExpression-to-count edge.** Its definition includes a literal such as `5`.
  O2 additionally requires an explicit Operand Area claim. GroupingSymbol alone is insufficient.
- Existing algebra range/sign/zero exclusions and the Variable range exclusion remain unchanged
  in this counterfactual. Their planned conversion into coverage exemptions is a later policy step.
- Missing range and static-selection completeness remain advisory. NumberSense includes
  unbounded intervals; this proposal does not claim that every future descendant admits a finite
  range label. Quantity semantics and the known representation gap remain separate work.
- `LD-OPERANDS-02` retains its role-specific obligations. The implementation adds the symbolic
  completeness exemption described below. Smallest, largest, dividend and divisor widths remain
  separate roles; an annotated role does not activate all others.

## Before and after examples

| Task | Before entry rules (historical) | Accepted entry |
| --- | --- | --- |
| Estimate how many unit copies span a pencil | Four source selections contain no numeric trigger. | N1 activates through Estimation's NumberSense ancestry and requires kind, range, sign and zero. The owning configuration must establish the correct labels. |
| Explain a numerical ratio using “for every” | One ratio-language selection has no numeric trigger. | N1 activates through RatioInterpretation's ProportionSense ancestry. The actual quantities determine its numeric profile. |
| Calculate a quotient involving fractions | The full fraction-division execution route has 38 selections without operand count: 11 fraction/integer, 14 fraction/fraction and 13 integer/fraction. Neither operand rule starts. | O1 requires a count. These binary tasks should supply TwoOperands through their owning contract. |
| Interpret a marked group as an operand of a numerical expression | Eight grouped-subexpression selections have ArithmeticExpression + Operand but no count. | O2 requires the count of the agreed principal expression, not a count of the highlighted group as an extra operand. |
| Order unnumbered ribbons shortest to longest | No numeric trigger. | Remains outside the new numeric entries: pixel dimensions are rendering parameters, not assessed numbers. |

Examples are grounded in the [length-estimation view](../../src/visuals/views/measure/measure-length-estimate/view.tsx),
[ratio-language view](../../src/visuals/views/ratio/ratio-language-view.tsx),
[fraction-division view](../../src/visuals/views/fractions/fraction-division-view.tsx),
[grouped-expression declarations](../../src/generators/algebra/algebra-expressions/spec.ts)
and [qualitative ordering view](../../src/visuals/views/measure/measure-order/view.tsx).
Apply SPEC-G2, SPEC-G3, SPEC-11 and TSPEC-13 from the linked
[generator](../spec-generator.md), [general](../spec-general.md) and [target](../target-spec.md)
references: coverage never substitutes for mathematical or observable evidence.

## Counterfactual impact

Baseline: 1,547 targets, 2,019 generator/view routes and 4,833 source selections, of which
4,331 satisfy the unchanged outer gate. The audit adds relations in memory and evaluates
unchanged annotations with the existing compiler/evaluator. It does not generate replacement labels.

| Entry | Active source selections meeting the entry | Newly deficient selections | Targets affected | Generator/view pairs affected |
| --- | ---: | ---: | ---: | ---: |
| N1 | 4,030 | 5 | 5 | 2 |
| O1 | 3,124 | 1,224 | 294 | 61 |
| O2 | 8 | 8 | 1 | 1 |
| O1 or O2 | 3,132 | 1,232 | 295 | 62 |
| Combined proposal | See overlapping entry populations above | **1,237** | **299** | **64** |

The five N1 selections each lack all four families: 20 new missing assessments. O1/O2 add
1,232 missing-count assessments. These populations do not overlap; target populations can overlap.
The original single source range advisory remains, giving six missing-range selections overall.
No new width finding is inferred by cascading through missing count. The 1,237 selections are a
historical repair population identified before these entries became active, not the current source findings.

Of the 37 source selections with no numeric trigger, N1 catches five and leaves 32. Do not call
all 32 nonnumeric. A calibrated liquid-jug task and two shape-count construction selections are
clear follow-ups. MeasuringVolume can also mean qualitative comparison, while ShapeClassification
can concern shape recognition without counting. Those broad Areas cannot safely distinguish the
cases. Review an independent quantitative task condition or the existing AngleCount/VertexCount
annotations separately; do not broaden N1 just to capture particular modules.

Reproduction and exact subject/target/pair lists are retained in
`temp/area-lens-entry-review/inventory.json` and `counterfactual.json`, alongside the scratch
reproduction scripts. The source snapshot is
`temp/activation-policy-v0.37-review/after/subjects.json`, SHA-256
`970c358d6de768466c40109edeab8b433001c40ab62f340b4ecc06eb2b125989`.
Historical stored rows are also analyzed separately; they are the local October 30 snapshot and
are not evidence of regenerated v0.37 dataset acceptance.

## Decisions at the original review checkpoint

1. **Approve or refine N1/O1/O2 as coverage obligations.** Adopt them as alternatives in the
   existing graph, not as synthetic labels or an inference engine. Targets remain partial requests.
2. **Establish operand quantity contracts for the affected routes.** Count the principal required
   expression. For multiple relevant expressions, use a reviewed set of counts rather than adding
   every repeated numeral in solution workings. Use TwoOperands, ThreeOperands or FourOperands
   when justified. In v0.37 these are the available exact leaves; eligible OperandCardinality can
   express the broader claim where no exact leaf applies (for example unary or more than four).
   This follows SPEC-3 and does not permit a broad label when an exact available label is justified.
3. **Resolve the symbolic width consequence before repairing those cases.** Three existing
   AlgebraicExpression + Addition/Multiplication/Division selections carry IntegerNumbers for
   literal constants while variables remain unbound. Supplying count would activate today's
   integer-width rule, although the integer claim does not establish a finite width for every
   operand. Review that rule's context/quantity qualification; do not invent a width or suppress
   the structural count. See the [symbolic generator](../../src/generators/algebra/algebra-expressions/generator.ts)
   and [current width rule](../../src/validation/label-dependencies.ts).
4. **Reuse existing mathematical guarantees and then assess rollout.** Most repairs belong in
   invariant/schema profiles or justified configuration inference. Preserve task selection and
   replay. Range witnesses already prove tightness; no duplicate universal range calculator is
   proposed. Only after source repairs and checks should strict enforcement and generated-dataset
   acceptance change. Optional supplied-lens validity remains its own implementation step.

That original review changed documentation only. The implementation checkpoint below records the subsequently authorized source changes.

## Original review verification

The counterfactual compiles with the existing graph compiler and verifies all 7,751 captured
source/stored identities and annotation arrays unchanged. No new conflict or width assessment is
introduced. The independent semantic review checked the entry roots, affected populations and
quantity-contract limitations. The HTML proposal renders without script errors or page-level
horizontal overflow at 1,365px and 390px widths. Documentation references, embedded live-graph
freshness and whitespace checks pass. The documentation check retains two existing external-link
warnings. This documentation/proposal change does not require rerunning the production test suite.

## Implementation checkpoint

N1/O1/O2 are active in the shared graph. `LD-SYMBOLIC-WIDTH-01` exempts
`AlgebraicExpression` contexts from operand-width completeness only: operand count
still applies and supplied widths are neither removed nor prohibited. This resolves
the three symbolic-width cases without treating unknown quantities as fixed-width integers.

The shared dependency and orchestration checks pass (445 tests; evaluator, enforcement
and review serialization have 100% line coverage). The completed profile repairs and source audit
are recorded below; source verification is not a generated-dataset acceptance claim.

## Source repairs and profile migration

The approved repair includes profiles where runtime choices previously changed counts or
widths after label selection. The supported mathematics is preserved as the union of the
new profiles; generation-plan alternatives, seeded draws and cache identities may change.
Old images and VQA rows are not relabeled in place.

| Task | Before | After |
| --- | --- | --- |
| Three rows of four objects, written as `4 + 4 + 4` | Repeated-addend count chosen inside generation. | Select the three-operand profile first; emit `ThreeOperands`, with the exact selected widths. Four- and five-row cases remain available in separate profiles. |
| `(a + b) * c` word problem | No operand count or width declaration. | `ThreeOperands`; select one- or two-digit smallest-operand profile before drawing. Intermediate and final results do not determine this width. |
| `12 + 13`, with a rounded estimate | Original operands mixed across widths. | `TwoOperands` and `TwoDigitSmallestOperand` for this profile; proposed answers still participate in the existing range contract. |
| `a + b * c^n` | Mixed expressions with four, five or six primitive operands shared one configuration. | Four-operand expressions have `FourOperands`; the separate five/six profile uses the eligible family label because v0.37 has no exact leaf for those counts. |
| Fraction division | Numeric labels but no count. | Declare `TwoOperands`; each fraction is one operand of the quotient. |
| Algebraic expression `a + x` | Integer constants could indirectly require fixed operand widths. | Preserve `TwoOperands`; the symbolic context exempts width completeness without prohibiting supplied width evidence. |

For the three word-problem families, the width-only source-plan projection preserves every
previous mathematical route: letter-equation selections grow from 238 to 256, two-step from
88 to 108, and rounding from 134 to 150. Those 54 extra selections distinguish widths. The
final two-step inventory has 112 selections after three valid Grade 1 routes become available
through the precise count annotation. The direct
`100 / 100 * 100` two-step corner remains supported, but no public operation bundle
advertises its otherwise unreachable three-digit-smallest profile.

Count and width semantics are documented in [SPEC-G3](../spec-generator.md#spec-g3--declare-the-area-and-scope-capabilities-the-math-produces).
The broader optional-lens rollout remains separate: this work does not remove existing
algebra prohibitions or claim semantic validation of every annotated lens in every domain.

## Source checkpoint before canonical regeneration — 2026-12-01

At this checkpoint, the repaired source had **4,963 selections: 4,461 eligible and 502 outside the activation gate**.
There are no strict missing facets, conflicts, row issues, incomplete tuples or pending/invalid
inference selections. All 48 pattern selections resolve exhaustively from their configurations;
the other 4,915 require no inference expansion. Six missing-range advisories remain: one approved
multiplication-overflow case, one ratio-language selection and four length-estimation selections.
These findings are retained explicitly; the range gate has not been made strict.

All 2,019 previous target/generator/view routes remain after mapping eight changed Grade 3 target
IDs. The final inventory has 2,022 routes: the only additions are three valid Grade 1 three-addend
word-problem routes. Grade 3 fact-computation targets now explicitly request `IntegerNumbers`.
The fraction-operation view requires an original target request for `FractionNumbers` or
`MixedNumbers`; an integer operand inside a fraction task does not establish an integer-only
fact task. This prevents 40 unintended fractional routes while retaining all seven existing
fraction-operation routes, their 27 selections and all four mixed-number routes.

The audit is recorded in `temp/area-entry-repairs/final-audit/source-review.json`, with route
retention evidence in `fraction-route-proof.json`. Its audit JSON SHA-256 is
`99f6c26af71c4a228b1476fd0033c1aef63e5fcd32515e0802ab3931f368a854`.
The source guard confirmed the 1,704 audited files stayed unchanged throughout the run.

### Verification at the source checkpoint

The complete suite passed: **1,087 files / 10,225 tests**. After a Windows process-start
failure interrupted an unrestricted run, verification completed with
`npx vitest run --coverage --maxWorkers=2`, followed by
`npx vite-node src/scripts/check-generator-coverage.ts` (the two stages of
`npm run test:coverage`). All generator-file thresholds pass: aggregate coverage is
98.85% statements, 97.28% branches, 100% functions and 99.40% lines.

Final type checks, generator/view contracts, CCSS standards validation, documentation and
embedded-graph freshness checks pass. The HTML review also passes all six interactive rule
views, 22 relations, local links and 390/768/1440px viewport checks, with no browser errors
or page overflow. Documentation retains two pre-existing external-link warnings for retired
ontology plan documents. `git diff --check` passes.

The repository-wide check passed its first six stages; its annotation stage still reports
538 strict findings in the historical dataset described below. That stored-artifact failure
is separate from the passing repaired-source audit and is not waived by the test results.

### Historical artifact baseline

The stored baseline for this checkpoint was the October 30 ontology-0.33 snapshot, containing 2,918 rows
(generation `b73ff2111380a3f86594a79b9b6087a6f9e7d288a2459721b9b5985502916cb2`).
Under the new policy, 486 of those historical rows produced 538 strict missing-facet findings.
They were not generated from the repaired source. This artifact baseline is distinct from the
committed VQA cache at `f3ae9305`: that cache contains 4,868 unique passing keys across 184 files
and has independent history. Artifact comparisons use the former; cache churn uses the latter.
Neither baseline is evidence of acceptance for newly generated content.


## Canonical regeneration checkpoint — 2026-12-01

At the pre-VQA-repair checkpoint, canonical generation produced **4,884 rows: 3,978 train and 906 validation**, with exact
asset evidence for all **1,547 targets and 2,022 target/generator/view routes**. The immutable
generation is `68ca2a7c51e47a6951e9dae62f31b0fab5a7242594b3fdadd0c4f9f7f049a47c`.
That source audit had **4,970 selections: 4,468 eligible and 502 outside the activation
gate**. It reports no strict failures, conflicts, incomplete tuples or pending/invalid inference.
All 48 pattern selections resolve exhaustively; the remaining 4,922 need no inference expansion.
The unchanged advisory range policy leaves six source findings and eleven stored-row findings:
one overflow row, two ratio-language rows and eight length-estimation rows.

### Repairs found during acceptance

The first regenerated snapshot covered 1,544 targets. Three targets generated valid primary
content but lost their evidence when an equivalent artifact was reused. The repairs preserve
all target definitions and matching routes:

| Affected task | Cause and correction |
| --- | --- |
| Concrete place-value subtraction | Operand bindings duplicated the operation already selected by another field. An explicit subtraction request and a broader request could therefore produce different receipts for identical math. [d74e3e3e](https://github.com/christian-bick/edugraph-dataset/commit/d74e3e3e) reads operation as resolved context, preserving all 67 routes, 126 selections and generated mathematics. |
| Count to 100 | Overlapping step-ten profiles could give the same sequence different `MultiplesOf10` evidence. [6ecefaa9](https://github.com/christian-bick/edugraph-dataset/commit/6ecefaa9) partitions the existing sequence support into disjoint profiles and exposes both alternatives to broad requests. All 31 routes remain; selections grow from 73 to 80. |
| Explain that the next count is one larger | Equivalent direction requests selected different partial annotation bundles. The same counting commit gives each direction one complete bundle, preserving all 11 routes and selections. |

Windows-backed storage also transiently denied an atomic publication rename. The bounded retry
in [048c7736](https://github.com/christian-bick/edugraph-dataset/commit/048c7736) retries the same
rename after 100/200/400/800 ms for transient permission/busy errors. It preserves atomic publication,
checks an already-existing shard, and retains rollback and lock cleanup; it never copies data
into the final destination as a fallback. The workflow is documented in [DOCS.md](../../DOCS.md).

### Sampling and artifact impact

The isolated coverage-repair comparison starts from the intermediate generation `a903d863…`
at source commit `048c7736`, not from the much older October artifact. Both sides contain the
same 4,884 sample identities, seeds and attempts. The repair reuses 517 shards and replaces 12:
4,879 images remain identical, five counting-sequence images change, and fifteen further rows
change labels without changing their image or mathematics. In total, 20 rows change labels,
182 change plans/replay receipts and ten change target associations.

For example, one step-ten sequence changes from `65, 75, …, 155` to `70, 80, …, 160` under
its selected profile. Finite-support checks confirm all five changed frames remain within the
previous supported mathematics, satisfy their selected range witnesses and carry the correct
multiples annotation. The profile partition can change the distribution and a fixed seed's
selected values; this is not a claim of identical sampling weights. All 93 retained additional
target associations pass plan-admission and resolved-target-coverage checks.

Evidence is in `temp/area-entry-acceptance/coverage-repair-comparison.json`,
`repair-sampling-verification.json`, `place-value-preservation.json` and `counting-plan-impact.json`.
The broader `artifact-comparison.json` separately compares the October-0.33 artifact with this
generation; its larger delta includes intervening work and must not be attributed solely to
these three coverage repairs.

### Verified gates before the VQA repairs

The complete suite passed **1,089 files / 10,245 tests**, followed by every generator coverage
threshold. Aggregate coverage remains 98.85% statements, 97.28% branches, 100% functions and
99.40% lines. All seven repository-check stages now pass, including the strict annotation gate.
Every stored primary row passes exact mathematical/task replay and annotation checks. Independent
range-witness checks cover 432 rows through six existing owner contracts; this does not add a
universal semantic validator or rerender the PNGs. Source and generation guards remain unchanged.

The physical image audit (`images-final.log`) checks all 4,884 images with no errors and three
same-split duplicate warnings; each duplicate group has identical annotations. Split integrity
passes with training evidence for every matched route and no cross-split content leakage. Its coverage warnings remain explicit: 70 of 523 allocated validation routes
have no validation evidence; 180 of 337 views and 132 of 414 labels have no validation samples.
These passing integrity checks do not establish complete held-out coverage.

The local union merge passes with 3,978 train and 906 validation assets. Its physical image
check also reports zero errors and the same three duplicate-warning groups. The generated
asset index passes `validate:asset-index --spec=ccss`, covering 1,547 label sets through 4,922
references to 4,884 distinct assets. Additional references preserve target associations without
inventing extra physical samples. This is local acceptance evidence, not a publication.
The results are recorded in `union-asset-acceptance.json`, `union-merge.log`, `union-images.log`,
`asset-index-generation.log` and `asset-index-validation.log`.

These offline and local union results belong to generation `68ca2a7c…`. Its completed VQA
findings and the resulting source repairs are recorded below. They do not establish acceptance
for the replacement generation. Use `f3ae9305` for the committed cache comparison; acceptance
reports remain under `temp/area-entry-acceptance/` and dependency audits under
`temp/label-dependencies/ccss/`.

### Completed initial VQA and resulting repairs

The initial VQA completed for **4,884 images: 4,882 passed, two failed, none uncached and no
request errors**. Both failures were confirmed at HIGH reasoning and concerned `ThreeOperands`
on conversion-story Solution images: the work showed conversion and addition in separate binary
equations without displaying the principal combined expression. The original decisions remain
preserved in `vqa-initial-complete.log`, `vqa-initial-report.md` and `vqa-initial-summary.json`.

The cache held 4,882 distinct keys for those 4,884 images; 1,160 keys were fresh relative to the
committed baseline. Fresh evaluations included 62 HIGH reviews and 43 rows with 49 uncertain
label checks. The complete report counted 82 rows with uncertain labels, including reused
historical decisions. Uncertain verdicts retain their existing passing policy; these counts do
not certify semantic correctness or remove the zero-bound follow-up below.

| Repair | Before and after | Focused evidence |
| --- | --- | --- |
| [60b4ae80](https://github.com/christian-bick/edugraph-dataset/commit/60b4ae80): conversion total display | `0.9 × 1,000 = 900` and `900 + 200.25 = 1,100.25` were separate supporting steps. The green total card now also presents `0.9 × 1,000 + 200.25 = 1,100.25`, with the target unit identified. Division-direction stories receive the equivalent combined calculation. Generator mathematics and `ThreeOperands` stay unchanged; the local checklist describes the visible calculation. | 19 tests pass with 100% helper coverage. All 28 Question-mode fixture renderings are byte-identical as markup across seven unit pairs, both conversion directions and both number kinds; all 28 Solution renderings expose the combined expression. |
| [5e777341](https://github.com/christian-bick/edugraph-dataset/commit/5e777341): fraction operand-count ownership | Recognizing two equivalent fraction values does not itself require an operation. `TwoOperands` moves from the generator invariant to its existing multiplication profile; calculation views require that profile. Recognition outputs lose the unwarranted count, while explanation outputs make their existing multiplication claim explicit. | 83 tests across 13 files pass. All 17 routes and 38 selections remain; 38 replayed draws preserve mathematical data, view configuration, random state, seed and attempt. Eight rows change labels: four lose `TwoOperands` and four gain `Multiplication`. |

The fraction repair arose from reviewing uncertain results, rather than weakening a failed VQA
gate. Its evidence is in `fraction-equivalence-impact.json`; conversion controls and test logs
use the `conversion-story-` prefix in the same acceptance directory. Both repairs preserve task
selection and mathematics. New pixels are expected for conversion solutions; changed source,
checklists and annotation identities require fresh canonical artifacts and applicable VQA records.

Canonical regeneration at `5e777341` completed for 80 affected images, reusing 515 shards and
writing 14. The replacement generation is
`37722cd05f7e7e41323c3e8fa27d677f50d82e55a33d72e41213ff09d14e5db1`.
The following results assess that replacement generation; the 4,970-selection / 10,245-test
checkpoint above remains prior evidence.

### Replacement-generation verification

VQA now passes **all 4,884 images**, with zero failed, uncached or request-error outcomes. The
repair run reuses 4,834 cached decisions and all 50 reevaluations pass. The current report records
4,746 LOW passes and 138 HIGH passes; **69 images still contain uncertain label verdicts** under
the unchanged passing policy. The strict offline cache audit independently confirms exact passing
coverage for every generated sample. Evidence: `vqa-repaired.log`, `vqa-repaired-report.md` and
`cache-post-vqa-repairs.log`.

The comparison with `68ca2a7c…` preserves all 4,884 sample identities, mathematical data, task
identities, seeds, attempts and target associations, including all 1,547 targets and 2,022 routes.
Exactly 21 images change, all conversion Solutions (14 train and seven validation); every
Question image is unchanged. The eight fraction label corrections are exactly those described
above. There are 4,825 completely unchanged rows. Another 22 whole-number/tenths fraction rows
change only their plan input-hash metadata because they share the affected view declarations.
The generation reuses 515 shards and replaces 14. These checks are recorded in
`vqa-repair-verification.json` and `vqa-repair-comparison.json`.

All seven repository-check stages pass again. The strict dependency audit covers 4,970 source
selections and 4,884 stored rows with zero strict failures; the six source and eleven stored
range advisories remain. All 4,884 primary rows replay exactly; the separate 432 range-witness
checks retain their six-contract scope. The physical image audit reports zero errors and three
same-annotation duplicate groups. Split integrity still passes without leakage or configured-task
redundancy, with the previously listed validation-coverage warnings unchanged. Final logs use
the `post-vqa-repairs` suffix in `temp/area-entry-acceptance/`.

Local union merge and asset-index validation also pass for the replacement generation:
1,547 label sets, 4,922 references and 4,884 distinct assets, with complete target evidence.
The consolidated offline record is `offline-acceptance-post-vqa-repairs.json`; the same seventeen
range advisories, three duplicate-warning groups and held-out coverage gaps remain explicit.

The final full suite passes **1,090 files / 10,261 tests**, followed by all generator-file
coverage thresholds. Coverage is 98.85% statements, 97.28% branches, 100% functions and 99.40%
lines. Logs: `full-coverage-vqa-repairs.log` and `generator-coverage-vqa-repairs.log`.

The cache parser verifies 184 files containing 4,882 unique passing keys for 4,884 images; two
pairs share a valid key. It finds no malformed records, duplicate keys, stale/missing current
keys or wrong current sample associations. Against cache baseline `f3ae9305`, 4,388 sample
identities keep their image, 304 change images, 190 are added and 176 removed. Of the 304 image
changes, 296 keep seed and attempt, eight change attempt, and none change the seed scheme.
Key churn is 3,726 reused, 1,156 added and 1,142 removed. These are cache-history comparisons,
not the older October artifact comparison or the isolated two-repair comparison above.
Evidence: `cache-churn-review.json` and `churn-final.log`.

The module-boundary review finds no churn outside the authorized annotation, profile, rendering
and target changes. All thirteen modules with image/identity changes match that work; the
41 modules with key churn are accounted for by changed owners, Equation cleanup and Grade 3
target identifiers. Eleven reused keys now carry changed Grade 3 target IDs, all authorized by
the current graph. The eight attempt shifts occur in arithmetic pairs (three), letter-equation
stories (two), conversion stories (one) and arrays (two). They are consistent with changed
profiles and deduplication acceptance; the causes of individual historical rejected attempts
were not independently reconstructed. No unchanged-attempt case changes its seed.

**Final canonical dataset acceptance passes for generation `37722cd0…` under the current
policy**, including the full suite, replay, repository/dependency/image/split checks, VQA,
strict cached-dataset coverage, cache-churn review and local union/asset validation. This is
local acceptance, not a publication. The six source and eleven stored range advisories, 69
images with uncertain label verdicts, validation-coverage gaps and three same-annotation
duplicate-warning groups remain recorded limitations. The complete-when-present optional-lens
rollout remains subsequent work. Passing these gates does not exhaustively prove annotation
semantics or resolve the historical zero-bound discrepancy below.


### Historical zero-bound follow-up

Historical finding from the accepted `37722cd0…` generation. The [repair record below](#zero-bound-repair-and-generation-order-recovery) preserves the task while removing the supplemental bound; this original finding remains for provenance.

The new VQA uncertainty review found a pre-existing ownership discrepancy under
[SPEC-3](../spec-general.md#spec-3--most-specific-does-not-mean-leaf) and
[SPEC-G3](../spec-generator.md#spec-g3--declare-the-area-and-scope-capabilities-the-math-produces):
`fraction-arithmetic` declares `NumbersWithoutZero`, while the proper-product
`fractions-word-problem` solution adds a whole-number check such as `0 < 6/8 < 1`.
Here zero is a numerical bound, not a digit. The observed target is
`4.NF.B.4c-fraction-multiplication-word-problems~d0f12c9b`, train and validation Solution Mode,
instance 0. The train image was inspected; the validation profile constructs the same zero lower
bound. This identifies a concrete follow-up, not an exhaustive audit of the family.

The nonzero invariant (`8c352cb9`), whole-number-check renderer (`4449a28b`) and current bound
construction (`3f987c08`) all precede the Area-entry operand-label change (`644bca2c`). The existing
numeric-domain tests enumerate operation quantities but omit this view-generated bound. Resolve
that owner/projection discrepancy in the subsequent annotation consolidation; this acceptance
work does not redefine zero semantics or treat a passing/uncertain VQA verdict as proof of that
label's correctness.

### Zero-bound repair and generation-order recovery

The authored question asks, “How many meters of ribbon do the craft kits use altogether?”
The [local CCSS `4.NF.B.4c` text](../../public/coverage/ccss-tree.json) includes a whole-number bounding question in its illustrative
example. That makes bounding relevant mathematics, but it does not make it an assessed step in
this authored exercise. The [production target](../../src/spec/ccss/grade-04.ts) and
[leaf checklist](../../src/visuals/views/fractions/fractions-word-problem/checklist.md) request the fraction product,
its visual explanation and its unit-bearing answer. The original implementation (`4449a28b`)
also asks only for the total. Removing its supplemental check therefore preserves the actual
learner task and required evidence under [SPEC-3](../spec-general.md#spec-3--most-specific-does-not-mean-leaf)
and [IMPL-V11](../implementation-view.md#impl-v11--preserve-the-whole-matched-claim).

Before, a proper-product Solution showed `0 < 6/8 < 1` alongside `NumbersWithoutZero`.
After, the Solution ends with the equal-copy model, unit-fraction derivation, combined product,
completed equation and answer in meters of ribbon. The whole-number check is removed for both
proper and improper products, together with the unused presentation-only bound fields. Question
Mode still withholds the product and answer. No target, capability, checklist, mathematical
payload, annotation, profile or random draw changes. A future exercise that asks learners to
bound the answer needs a separately reviewed task contract and annotations for those bounds;
this repair neither redefines zero nor hides a required zero-valued operand or result.

The first source-only regeneration exposed a separate pipeline defect: restored match tuples
followed the persisted graph's lexical target-key order, whereas fresh and delta matching use
authored target order. Since duplicate rejection depends on earlier draws, the shortcut changed
samples beyond this rendering repair. Scoped generation recovered the established order without
altering targets or seeds. The approved pipeline repair restores authored target/pair order
and makes selected catalog loading follow full discovery's relative-path order. Its source is
committed at `7c2bf953`.

After recovery candidate `89bc3225…`, an authoritative graph rebuild produced final generation
`d81b96f629309e85eca70f998973dba0fe03283150c009a75a137ff6e0472bbf`. Fresh matching scanned all
1,547 targets and 372 compatible pairs, finding no changed graph nodes and rendering no images;
all 529 shards were reused. Compared with accepted baseline `37722cd0…` (commit `2a4d0c80`),
the final generation retains all **4,884 rows**, every sample identity, mathematical payload,
annotation, selection, seed, attempt and target association. Exactly **three Solution images**
change: train proper and improper products, plus validation proper products. The other **4,881
images are byte-identical**. The comparison also preserves 1,547 targets, 2,022 routes and all
source plans. Relative to that original baseline, 527 shards are reused and only the
word-problem train/validation shards change. Evidence: `temp/zero-bound-repair/artifact-comparison.json`
and `final-graph-rebuild.log` in the same directory.

Independent source and visual reviews confirm that all required story, model, equation and unit
evidence survives. The final generation passes VQA for all 4,884 images and local union/asset
validation. The recovered full VQA report is `2026-12-01T12-57-38-291Z__full.md` in
`temp/validation-reports/dataset-ccss/`: 4,747 LOW passes and 137 HIGH passes, with no failures,
uncached images or pending reviews. Its 68 samples with 72 uncertain label judgments remain
subject to the existing passing policy; these verdicts do not exhaustively prove semantics.

The cache review against `2a4d0c80` verifies 4,882 unique passing records for 4,884 images,
including two legitimate shared keys. Exactly three image/cache keys change at unchanged seeds
and attempts; 4,879 keys are reused. Four restored whole-equivalence records were re-evaluated
after the ordering recovery, changing evaluation/provenance fields only. No current key is
missing or stale, and no sample association is wrong. Evidence:
`temp/zero-bound-repair/cache-churn-review.json`.

The ordering regressions cover canonical persisted-index round trips, selected subsets,
missing/stale plans, catalog path order, real fraction collisions and nonempty duplicate-target
associations. Fresh and restored generation agree on complete replay/provenance records; a
reversed-order control changes collision winners. Focused tests and types pass, and the new
restoration helper has 100% statement/branch coverage.

The full coverage suite passes **1,091 files / 10,271 tests** and every generator-file threshold:
98.85% statements, 97.28% branches, 100% functions and 99.40% lines. The first run hit the existing
five-second timeout in an unchanged fraction-equivalence test. It passed in isolation and in the
complete two-worker rerun without changing the test or its timeout. Evidence:
`full-coverage-final.log` and `generator-coverage-final.log` in `temp/zero-bound-repair/`.

All seven repository-check stages pass. All 4,884 primary rows replay exactly; the separate 432
range-witness checks retain their existing six-contract scope. Strict dataset audit confirms
canonical freshness and exact passing cache coverage. The materialized local union and asset
index also pass: 3,978 train and 906 validation rows, 1,547 label sets, 4,922 references and 4,884
distinct assets, with complete target evidence. Evidence is in `final-repository-check.log`,
`replay-verification.json`, `final-cache-audit.log`, `final-union-merge.log` and
`final-asset-index-validation.log` in the same repair directory.

**Final canonical dataset acceptance passes for `d81b96f6…`**, including the zero-bound repair
and durable generation-order correction. This is local acceptance, not publication. Six source
and eleven stored range advisories, 68 images with uncertain label verdicts, held-out coverage
gaps and three same-annotation duplicate-warning groups remain. The concrete zero-bound finding
above is resolved; broader complete-when-present optional-lens enforcement remains subsequent work.
