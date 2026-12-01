# Area-based entry rules for mandatory lens coverage

Date: 2026-12-01. Status: **entry rules and profile repairs implemented; source audit passed; regenerated dataset acceptance pending**.
Ontology: pinned `0.37.0`. This follows the [optional-lens decisions](optional-label-lenses.md)
and the [accepted outer activation boundary](activation-domain-review.md#accepted-activation-rule-and-v0370-rollback).
The user approved defining explicit Area entries before implementing optional-lens enforcement.
This document records the approved entry rules and their original counterfactual audit. The graph now implements them; the figures below describe the pre-repair source snapshot, not current readiness.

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

## Final source audit — 2026-12-01

The repaired source has **4,963 selections: 4,461 eligible and 502 outside the activation gate**.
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

### Final verification

The complete suite passes: **1,087 files / 10,225 tests**. After a Windows process-start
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

### Dataset adoption still required

The local stored dataset is the October 30 ontology-0.33 snapshot, containing 2,918 rows
(generation `b73ff2111380a3f86594a79b9b6087a6f9e7d288a2459721b9b5985502916cb2`).
Under the new policy, 486 of those historical rows produce 538 strict missing-facet findings.
They are not generated from the repaired source. Images and cached VQA records have not been
regenerated or relabeled in place. Regenerate affected content, review changed generation plans
and sampling, then run replay, VQA, strict dataset/image validation and split/churn acceptance
before claiming dataset readiness. The complete-when-present optional-lens rollout remains a
subsequent implementation step.
