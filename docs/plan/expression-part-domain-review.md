# Expression-part domain review

Date: 2026-12-01. Reviewed dataset commit `2ac55cd8b1fdb3d49e596411002d00254ad9803e`, pinned to
ontology 0.36.0. **Proposal declined.** The user chose to keep Operand, Factor and Term in their
general expression roles, reverse v0.36.0's arithmetic-evaluation restructuring in v0.37.0, and
allow formal companions in the dataset activation policy. The examples and projections below
record the reviewed alternative, not the adopted policy. Existing task annotations remain valid.
See the [activation decision](activation-domain-review.md#accepted-activation-rule-and-v0370-rollback).

## Original recommendation (not adopted)

Add `partOf ArithmeticEvaluation` to Operand, Factor and Term, retaining their current definitions
and ExpressionStructure parents. These roles describe knowledge used to formulate and evaluate
numerical expressions, alongside the grouping and precedence conventions already placed there.
Their general and symbolic uses remain valid. No annotation repair is indicated for the 23
reviewed numerical-expression selections.

This applies ONT-S1: shared constituent membership is not exclusive domain typing or capability
inheritance. It does not settle mandatory numeric coverage for every task carrying one of these
labels. The complete Area conjunction still matters.

## Evidence from the current tasks

The existing generator distinguishes numeric and symbolic structural frames. The view asks learners
to identify or interpret their structure, without asking for unused totals. These are evidenced
competency claims under SPEC-11, TSPEC-13 and IMPL-V11, rather than labels for incidental notation.

The examples below come from the actual generator and shared renderer at seed 37. Numeric and
symbolic rows use their own admitted configurations; numbers differ because their domains differ.

| Role | Current numeric question and solution | Symbolic counterpart | Numerical selections |
| --- | --- | --- | ---: |
| Term | In `7 × (-7) - 6 × (-7) + 5`, classify the marked `7 × (-7)`. The solution identifies a complete signed additive term and shows all three terms. | In `6 × x - 6 × (x) + 1`, classify `6 × x` as a term. | 7 |
| Factor | In `4 × (1 + 1)`, classify the marked `4`. The solution identifies one multiplicative component. | In `6 × (x + 6)`, classify `6` as a factor. | 8 |
| Operand | In `4 × (1 + 1)`, explain how the marked `(1 + 1)` acts as one input of the enclosing operation. The solution preserves the inner sum and identifies the group as one whole factor. | Interpret `(x + 6)` as one input in `6 × (x + 6)`. | 8 |

Before the proposal, each numeric row is excluded by Rule A because its role Area has only a
formal structural path. After the proposal, it qualifies without changing its prompt, labels,
mathematical quantities or learner action. The symbolic counterparts remain excluded by A because
AlgebraicExpression still has no arithmetic/intuitive path.

The general Factor claim is not automatically a Coefficient claim: the latter requires a designated
variable part. The separate coefficient task supplies that context explicitly (for example,
identifying the implied coefficient `1` of designated `x` in `x - (6)`). Likewise, ConstantTerm
is relative to designated variables; a wholly numeric term task does not introduce that extra
competency. Operand and Factor are separate roles in the ontology; Factor permits implicit factors,
whereas Operand describes an explicit input position. Do not equate them just because the grouped
multiplication example exhibits both meanings.

Source references:

- [Grade-six targets](../../src/spec/ccss/grade-06.ts): numeric/symbolic role alternatives in
  `identifyExpressionPartsBuilder` and `interpretSubexpressionsBuilder`.
- [Generator declarations](../../src/generators/algebra/algebra-expressions/spec.ts) and
  [implementation](../../src/generators/algebra/algebra-expressions/generator.ts): correlated role
  profiles and preserved structural expressions.
- [Shared renderer](../../src/visuals/views/operations/algebra-expression-view.tsx) and the
  [classification](../../src/visuals/views/operations/algebra-expression-parts/checklist.md) /
  [interpretation](../../src/visuals/views/operations/algebra-subexpression-interpretation/checklist.md)
  contracts: observable task and Question/Solution distinction.

## Proposed structural change and its full extent

| Area | Existing parent | Additional parent |
| --- | --- | --- |
| Operand | ExpressionStructure | ArithmeticEvaluation |
| Factor | ExpressionStructure | ArithmeticEvaluation |
| Term | ExpressionStructure | ArithmeticEvaluation |

Unlike GroupingSymbol and OrderOfOperations, these role families have specialization descendants.
The added arithmetic ancestry would reach **15 Areas**, not just the three directly edited:

- Operand plus Dividend, Divisor, Numerator, Denominator, Exponent, FunctionArgument, Minuend,
  Subtrahend, PowerBase and Radicand. Numerator specializes Dividend; Denominator specializes Divisor.
- Factor plus Coefficient.
- Term plus ConstantTerm.

All affected upward paths remain specialization followed by composition (ONT-S4); both parents
retain composition-only ancestry, no cycle or mixed child role is introduced (ONT-S5), and direct
label eligibility remains unchanged (ONT-E7). The three role families still have only specialization
children. Capability matching remains based on the unchanged specialization relations (SPEC-1).

Coefficient, ConstantTerm and FunctionArgument retain their variable-dependent or general-function
meanings. Their new ancestry would mean that their role families participate in arithmetic; it would
not assert that every use is a numerical task. Existing general ExpressionStructure membership and
all progression/constraint edges should be retained. No definition change is needed.

Keeping the present placement and addressing coverage through the full annotation conjunction is
also coherent. Creating NumericOperand/NumericFactor/NumericTerm duplicates is less useful under
ONT-D1: ArithmeticExpression combined with an existing role already expresses the numerical case.
Do not sever true specializations such as Coefficient → Factor merely to influence a coverage gate.

## Projected coverage

The projection uses the same 4,833 source selections as the verified v0.36 adoption and propagates
new membership through every structural descendant. Every Area in a selection is considered.
Targets, labels, existing obligations and algebra exclusions are held fixed.

- A: at least one valid Area, with every Area within Arithmetic or IntuitiveMathematics.
- B: at least one such Area, with every Area within those roots or FormalMathematics.

| Additional arithmetic membership | A admitted | B admitted |
| --- | ---: | ---: |
| None (v0.36.0) | 3,840 | 4,332 |
| Operand | 3,848 | 4,332 |
| Factor | 3,848 | 4,334 |
| Term | 3,847 | 4,333 |
| All three | 3,863 | 4,335 |

The current three-root policy admits 4,362 throughout. With all three edges, A recovers exactly the
23 numeric role selections and admits no additional symbolic selections. It retains 499 exclusions,
including 453 Equation selections. B additionally admits three symbolic selections: AlgebraicExpression
with Factor, Coefficient or Term. Its grouped-operand symbolic case was already admitted through
GroupingSymbol in v0.36.0. Existing algebra range/sign/zero exclusions still apply. B would retain
27 exclusions: 18 inequality, six sign-notation, one plain AlgebraicExpression and two variable cases.

Direct usage is small but not solely numeric: Operand occurs in 9 source selections / 2 targets /
4 stored samples; Factor in 9 / 2 / 6; Term in 8 / 2 / 6. Coefficient occurs in 1 / 1 / 2 and is
included through Factor's descendants. The other descendants have no current annotations in this
inventory, but future tasks would receive their new structural membership too.

These are membership projections, not rematching against a newly built ontology or proof of
complete optional-lens enforcement. A future ontology implementation must run its full build and
consumer checks before adoption. The current policy has not changed.

## Verification and next decision

The existing focused generator/spec/integration suite passes **41 tests across three files**.
It covers all 45 numeric expression selections (the 23 reviewed role selections plus the existing
operation profiles), eight symbolic/writing selections, direct/planned/replay equivalence, canonical
range evidence and 270 boundary/mode rendering projections. Captured example text comes from the
production generator and React renderer; this review did not regenerate dataset images or run VQA.

Ignored evidence: `temp/expression-part-review/project.ts`, `projection.json`, `provenance.json`,
`task-examples.tsx`, `task-examples.json` and `focused-tests.log`. The projection verifies source
parity against the v0.36 audit; only the two adoption regression test files differ from that capture.

Decision: do not implement these three parent edges. Retain the source-backed annotation findings
and use the agreed formal-companion activation policy. Complete, precise validation whenever an
optional lens is annotated remains a separate implementation stage.
