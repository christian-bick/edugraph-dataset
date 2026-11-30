# Activation-domain review after the letter-equation repair

Status: review only for ontology placement and activation policy. The letter-equation view repair
is implemented in source. Neither proposed ontology edge nor either activation rule is adopted.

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

## Review concepts before changing domain membership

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

## Consequences for the activation decision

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
branch. The dataset remains pinned to 0.34.0 and its activation policy is unchanged.
