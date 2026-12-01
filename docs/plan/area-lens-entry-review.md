# Area-based entry rules for mandatory lens coverage

Date: 2026-12-01. Status: **entry rules implemented; annotation/profile repairs and acceptance audit in progress**.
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
- The current `LD-OPERANDS-02` width rule remains unchanged for this review. Smallest, largest,
  dividend and divisor widths remain separate roles; an annotated role does not activate all others.

## Before and after examples

| Task | Current graph | Proposed entry |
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
review/repair population under the proposed policy, not failures of the currently enforced contract.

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

## Decisions needed before enforcement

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

No production annotation, enforcement declaration, ontology, image or VQA record changes in this review.

## Review verification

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
and review serialization have 100% line coverage). Generator/profile repairs and the
fresh source audit are tracked separately; this checkpoint is not a dataset acceptance claim.
