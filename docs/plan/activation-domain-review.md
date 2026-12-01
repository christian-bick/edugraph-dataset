# Activation-domain review after the letter-equation repair

Status: Rule B (arithmetic/intuitive anchor with formal companions) is accepted. Ontology v0.37.0
restores v0.35.0 structure while retaining v0.36.0 history. Earlier reviews and projections below
are historical checkpoints; the accepted rule and rollback are recorded in the final section.
The proposed Operand/Factor/Term parent links are declined.

This follows the [Equation annotation audit](equation-annotation-audit.md) and informs the
[optional-lens plan](optional-label-lenses.md). Counts use the 4,833 source selections at
`13e3193a0e36cf8899ff9d6687e6c217f3f8fd79`, with ontology 0.34.0. The view repair changes no labels,
matching routes, schemas, generator payloads or replay choices.

## Letter equations: construct, then solve

The earlier audit incorrectly described the 238 letter-equation selections as already eliciting
formalization. The renderer supplied the combined equation and intermediate calculation in
Question Mode; only the final value was left blank. This did not substantiate the claimed
construction task (SPEC-11, TSPEC-13, IMPL-V5).

For a story starting with 11 items and adding 7, then 2:

| Before | After |
| --- | --- |
| Question supplies `(11 + 7) + 2 = n`, `11 + 7 = 18`, and `18 + 2 = n`. Learner fills `n`. | Question asks the learner to write an equation with `n`, then solve it. Separate spaces collect the equation and final value. |
| Solution shows the supplied equation and final answer. | Solution reveals the combined equation, `11 + 7 = 18`, `18 + 2 = 20`, and `n = 20`, with the story retained. |

When the last operation is division, `n` is explicitly the number of items in each final group.
No equation or worked step is supplied in Question Mode. The shared renderer and the leaf's
observable checklist now agree. Existing Equation and Formalization annotations are retained.

Focused verification passes: 91 tests across six files and TypeScript. New regressions cover all
ten native operation combinations at three canonical bounds, both domain endpoints, input and
PRNG preservation, and sibling presentations. The existing integration tests retain all 238
range cells and their endpoint/mode projections. Eight native Playwright previews were inspected:
Question and Solution for small addition, repeated division, large multiplication/division and
large subtraction. Text and response areas fit without clipping.

The final `npm run check` passes all seven repository gates. Its fresh source audit retains the
same 4,833 selection identities, label sets and plan/variant hashes as the pre-repair review.
The cache-churn report confirms no stored identities or images changed; it does not assess the
new renderer until dataset regeneration. Focused test and repository-check logs are retained with
the native previews.

These are source and native-preview checks. Stored dataset images and VQA acceptance have not
been refreshed. Ignored reproduction scripts, generated payloads and previews are in
`temp/letter-equation-repair/`.

## Original placement review (ontology 0.34.0)

Ontology references: ONT-D5 requires evidence of the concept, ONT-S1 distinguishes constituent
membership from specialization, ONT-S4/S5 govern complete structural paths, and ONT-E7 governs
label eligibility. The following recommendations are based on the 0.34.0 definitions, rather
than on obtaining a preferred activation count.

| Concept and example | Current structural placement | Recommendation |
| --- | --- | --- |
| `ArithmeticExpression`: interpret or construct `2 × (8 + 7)` using only numbers and arithmetic operations. | Specializes `MathematicalExpression`, which is part of `FormalMathematics`. | Add `partOf Arithmetic`, retaining specialization. Numeric expression knowledge belongs to arithmetic even when the learner does not evaluate it. |
| `GroupingSymbol` / `OrderOfOperations`: explain parentheses in `3(x + 2)` or precedence in `a + b × c`. | Part of `ExpressionStructure`, which is part of `FormalMathematics`. | Retain their general placement. Their competencies apply to both numeric and symbolic expressions. Do not remove justified annotations or broaden these concepts' domain membership solely to satisfy activation. |
| `DecimalNotation`: write a decimal numeral from its number name, or explain why the 3 in `2.35` means three tenths. | Specializes `NumberNotation`, which specializes `MathematicalNotation` in `FormalMathematics`. | Add `partOf IntuitiveMathematics`, retaining specialization. This is foundational representational knowledge; computation and magnitude have their own Areas. |

`partOf` is not exclusive domain typing: sharing a concept with algebra does not logically forbid
another Arithmetic parent. Keeping the two general syntax concepts in their present location is
a semantic recommendation, not a structural-validator restriction.

`ArithmeticExpression` and `DecimalNotation` currently have no structural children. Both proposed
edges preserve direct label eligibility and obey the specialization-then-composition path rule.
Their proposed parents already have constituent children. Do not move `MathematicalExpression`
itself into Arithmetic: that would also bring `AlgebraicExpression` and `PiecewiseExpression`.

Keep `WritingNumbers` and its three agreed children (`DigitNotation`, `NumberNameNotation`,
`IntegerNotation`) unchanged. A direct IntuitiveMathematics parent for DecimalNotation avoids
silently broadening that deliberately bounded group. Decimal arithmetic remains arithmetic;
`NumerationWithDecimals` already covers intuitive magnitude, ordering and place value. Merely
printing a decimal is still not evidence for DecimalNotation.

### Grouped calculation has an existing arithmetic concept

`ArithmeticEvaluation partOf Arithmetic` already describes structured formulation and evaluation
of numerical statements. The grouped-calculation producer currently labels ArithmeticExpression,
GroupingSymbol and OrderOfOperations, while its view asks: "Find the value. Evaluate inside the
grouping symbols first." A focused follow-up should review ArithmeticEvaluation for that task.

Keep this separate from expression writing ("Do not find its value") and interpretation
("Do not evaluate the expression"). The current ArithmeticEvaluation definition also mentions
formulation, so its use should follow the precise task and evidence, not its name alone. None of
these annotation changes is implemented here.

Adding ArithmeticEvaluation to the calculation task alone would bring its seven selections into
Rule B below. It would not satisfy Rule A: the justified grouping and precedence Areas would
still be outside its two-root boundary.

## Original activation projections

- **Rule A:** at least one valid Area, and every Area has a structural path to Arithmetic or
  IntuitiveMathematics.
- **Rule B:** at least one Area has such a path, and every Area is within Arithmetic,
  IntuitiveMathematics or FormalMathematics. This is not unrestricted "any arithmetic label".

Shared formal ancestry does not disqualify an Area that also has an allowed two-root path.
Holding source annotations and existing obligations/exemptions fixed gives:

| Placement scenario | Rule A covered | Rule B covered | Excluded from the current 4,362 by A / B |
| --- | ---: | ---: | ---: |
| Current ontology 0.34.0 | 3,732 | 4,279 | 630 / 83 |
| Add ArithmeticExpression to Arithmetic only | 3,771 | 4,327 | 591 / 35 |
| Add DecimalNotation to IntuitiveMathematics only | 3,740 | 4,283 | 622 / 79 |
| Both proposed edges | 3,779 | 4,331 | 583 / 31 |

These are membership projections on the same selections, not an adopted ontology, a regenerated
matching report, or proof of complete optional-lens enforcement. The proposed leaf edges have no
structural descendants, so their two-root membership effects can be calculated directly.

Examples after both proposed edges:

- Decimal reading/writing and decimal-line tasks satisfy both rules. Four previously pure-formal
  decimal reading/writing selections enter B; four decimal-line selections were already in B.
- A plain numerical-expression writing or interpretation task satisfies both rules.
- Grouped calculation and grouped-expression writing still fail A because grouping and precedence
  remain formal companions; B covers them.
- Genuine arithmetic equation construction still fails A when Equation is supplied; B covers it.
- The 48 selections newly entering B through ArithmeticExpression include 23 numeric-expression
  structure cases from the `algebra-expressions` generator. Its numeric profiles explicitly use
  ArithmeticExpression; symbolic profiles use AlgebraicExpression. Directory names are not domains.

The placement corrections therefore reduce the unexplained exclusions but do not settle the
mixed-competency policy. Rule B also already covers three symbolic-operation contexts carrying
AlgebraicExpression with Addition, Multiplication or Division; existing range/sign/zero exemptions
still apply. Choosing the gate must remain separate from removing those prohibitions and enforcing
complete, precise labels whenever an optional lens is supplied.

Next decision: review the two proposed ontology edges and the calculation annotation separately,
then choose how mandatory coverage should treat genuine formal companions. The activation policy
and dependency graph remain unchanged in this repair.

## Approved follow-up

The follow-up decision is to add ArithmeticExpression to Arithmetic and to broaden WritingNumbers
with both DecimalNotation and FractionNotation. DecimalNotation will therefore reach
IntuitiveMathematics through WritingNumbers rather than through the direct parent proposed above.
Their existing NumberNotation specialization remains. The WritingNumbers definition and examples
must cover the expanded family.

This supersedes the earlier recommendation to keep WritingNumbers at three children. The table
above records the original two-edge projection and does not include FractionNotation; it must not
be treated as a projection of this revised change. Ontology implementation belongs on a separate
branch. That work is released and adopted as 0.35.0 below; the activation policy is unchanged.

## Verified ontology 0.35.0 adoption

The [adoption record](../history/ontology-v035-adoption.md) verifies the released package and a
fresh before/after audit. ArithmeticExpression now belongs to Arithmetic; DecimalNotation and
FractionNotation reach IntuitiveMathematics through WritingNumbers, retaining their formal paths.

| Membership gate | 0.34.0 covered | 0.35.0 covered | Excluded from the current 4,362 after adoption |
| --- | ---: | ---: | ---: |
| A: every Area within Arithmetic or IntuitiveMathematics | 3,732 | 3,789 | 573 |
| B: at least one such Area, with formal companions allowed | 4,279 | 4,331 | 31 |
| Current three-root policy | 4,362 | 4,362 | 0 |

FractionNotation adds ten A admissions beyond the earlier two-link projection: six decimal
conversion/equivalence selections and four quotient-interpretation selections. It adds no further
B admissions because those tasks already have arithmetic companions.

All 1,547 targets, 2,019 complete routes and 4,833 selections retain their labels and identities,
including plan and variant hashes. All production audit evaluations and findings are identical.
The 31 B exclusions and three included symbolic-operation edge cases still need a policy decision.
No activation, prohibition or optional-lens enforcement change is part of this package adoption.

## Verified ontology 0.36.0 adoption and remaining decision

The [v0.36.0 adoption record](../history/ontology-v036-adoption.md) verifies the released package.
ArithmeticEvaluation now organizes IteratedOperation, GroupingSymbol and OrderOfOperations.
Grouping and precedence retain their general meanings and formal paths while gaining Arithmetic
membership. IteratedOperation retains its label and arithmetic path, but no longer specializes
the organizer. ArithmeticEvaluation itself is ineligible; no existing source or stored annotation
uses it. This supersedes the earlier calculation-label proposal without changing task annotations.

| Membership gate | 0.35.0 covered | 0.36.0 covered | Excluded from the current 4,362 |
| --- | ---: | ---: | ---: |
| A: every Area within Arithmetic or IntuitiveMathematics | 3,789 | 3,840 | 522 |
| B: at least one such Area; every Area within those roots or FormalMathematics | 4,331 | 4,332 | 30 |
| Current three-root policy | 4,362 | 4,362 | 0 |

A gains 51 selections: 32 power-expression/precedence selections and 19 grouped-expression
selections, including seven calculations and twelve writing/interpretation selections. B gains
one symbolic subexpression selection because GroupingSymbol now has an arithmetic path. Shared
structural membership alone does not establish that the whole task is numerical (ONT-S1).

The examples below illustrate existing task families; displayed numbers are schematic, not newly
rendered samples. Counts refer to source annotation selections, not images or individual labels.

| Task and annotation context | A in 0.35 → 0.36 | B in 0.36 | What remains to decide |
| --- | --- | --- | --- |
| Evaluate `2 × (3 + 4)`; ArithmeticExpression + GroupingSymbol + OrderOfOperations (seven calculation selections). | Excluded → covered | Covered | The requested structural fix resolves grouped calculation. |
| Evaluate an expression with powers and precedence; ArithmeticExpression + Exponentiation + OrderOfOperations (32 selections). | Excluded → covered | Covered | Precedence no longer disqualifies an arithmetic expression. |
| Construct an equation from a story, then solve for `n` (238 letter-equation selections). | Excluded → excluded | Covered | Equation is an intended competency after the repair. Decide whether this genuine formal companion should make numeric coverage optional. |
| Identify parts of a numerical expression; ArithmeticExpression with Operand, Factor or Term (23 selections, including eight with GroupingSymbol + Operand). | Excluded → excluded | Covered | Those general expression-part Areas remain formal. Review their placement and evidence before assuming a broader activation rule is needed. |
| Interpret a grouped operand in a symbolic expression; AlgebraicExpression + GroupingSymbol + Operand (one selection). | Excluded → excluded | Newly covered | B treats shared grouping knowledge as an arithmetic anchor even in a symbolic task. Existing algebra range/sign/zero exclusions still apply. |

Of A's 522 exclusions, 453 have Equation: 238 are the repaired letter task, with 215 across other
equation competencies. The remaining 69 include the numerical expression-part cases above,
inequality/sign contexts, number notation, symbolic expressions and variables. B's 30 exclusions
are 18 inequality, six sign-notation, four symbolic-expression and two variable selections. B also
retains its three earlier AlgebraicExpression + Addition/Multiplication/Division contexts.

The ontology corrections settle grouping and precedence without changing the activation policy.
The next decision concerns genuine mixed competencies, especially Equation and numerical expression
parts, alongside B's symbolic admissions. Neither the number of admitted selections nor directory
names determine the appropriate policy. Keep coverage decisions separate from complete, precise
validation of any supplied lens.

Fresh before/after audits preserve all 1,547 targets, 2,019 complete routes and 4,833 selections,
including labels and plan/variant hashes. The entire production audit changes only ontology
provenance and its derived policy hash. The current policy's findings and single source range
advisory remain identical. Reproduction evidence is in `temp/activation-policy-v0.36-review/`.
Stored samples retain their historical generation provenance; regeneration and VQA remain pending.

## Focused expression-part follow-up

The [Operand, Factor and Term review](expression-part-domain-review.md) supports adding these three
shared role families to ArithmeticEvaluation while retaining their general expression membership.
Their current numeric annotations are evidenced; no annotation repair is indicated. The proposal
would recover all 23 numerical role selections under A, bringing its coverage to 3,863 and leaving
499 exclusions, including 453 Equation selections. B would reach 4,335 by also admitting three
symbolic role selections. The review documents all 15 Areas whose ancestry would change, including
specialization descendants. These are projections only; ontology 0.36 and activation remain unchanged.

## Accepted activation rule and v0.37.0 rollback

The user chose application activation with formal companions rather than further broadening the
ontology. v0.37.0 reverses v0.36.0's restructuring: GroupingSymbol and OrderOfOperations retain only
their general ExpressionStructure parent; IteratedOperation again specializes ArithmeticEvaluation;
ArithmeticEvaluation regains eligibility. The v0.35.0 ArithmeticExpression and five-topic
WritingNumbers placements remain. Published v0.36.0 artifacts remain available.

The dataset coverage gate now requires both:

1. At least one resolved Area structurally within Arithmetic or IntuitiveMathematics.
2. Every resolved Area structurally within Arithmetic, IntuitiveMathematics or FormalMathematics.

`anyAreasWithin` declares the first condition alongside `allAreasWithin`. Shared ancestry qualifies;
no label is inferred or added. The graph's obligations, conflicts, algebra exclusions and advisory
range/selection settings remain unchanged. Complete-when-annotated optional-lens enforcement is
still subsequent work.

Examples: Addition + Equation and ArithmeticExpression + Operand qualify. Equation alone does not.
AlgebraicExpression + GroupingSymbol + Operand loses the arithmetic anchor introduced in v0.36.0
and does not qualify. AlgebraicExpression paired with Addition, Multiplication or Division still
qualifies through the operation Area; existing algebra exclusions continue to apply.

The verified v0.35-equivalent membership is 4,331 of 4,833 source selections, compared with 4,362
under the former all-three-roots gate. The 31 newly optional selections comprise 18 inequality,
six sign-notation, five symbolic-expression and two variable selections. This is a coverage-policy
change, not an annotation repair. The [v0.37.0 adoption record](../history/ontology-v037-adoption.md)
verifies the released package, source identities and audit effects. Exactly 31 source selections
and 42 historical stored samples leave completeness scope; all retained eligible evaluations and
all target/selection/plan/variant identities are unchanged.
