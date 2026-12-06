# CCSS High School N-RN Target-Spec Plan

## Source Scope

The source is the High School → Number Systems and Quantity → N-RN subtree of `public/coverage/ccss-tree.json`. The destination is `src/spec/ccss/highschool-n-rn.ts`.

| Leaf | Source quotation |
|---|---|
| `N-RN.A.1` | “Explain how the definition of the meaning of rational exponents follows from extending the properties of integer exponents to those values, allowing for a notation for radicals in terms of rational exponents.” |
| `N-RN.A.2` | “Rewrite expressions involving radicals and rational exponents using the properties of exponents.” |
| `N-RN.B.3` | “Explain why the sum or product of two rational numbers is rational; that the sum of a rational number and an irrational number is irrational; and that the product of a nonzero rational number and an irrational number is irrational.” |

## Proposed Disposition

### Proposed Active Targets

| Prefix / competency | Builder dimensions (permutations) | Required artifact evidence | Expected production matches |
|---|---|---|---|
| None. | — | — | — |

### Proposed Beyond-Scope Entries

| Leaf / competency | Reason |
|---|---|
| None. | — |

### Proposed Intentional Equivalences

| Definition pair | Reason |
|---|---|
| None. | — |

### Proposed Ontology TODOs

| Leaf / competency | Ontology package | Missing ontology distinction / proposal |
|---|---|---|
| None. | — | — |

### Proposed Implementation TODOs

A bare module id means reuse, △ means expand and ＋ means new.

| Leaf / competency | Proposed labels and dimensions | Evidence required from a future artifact | Implementation TODO | Generator | View |
|---|---|---|---|---|---|
| `N-RN.A.1-derive-rational-exponent-meaning` — Explain why extending the integer-exponent laws determines the radical meaning of a rational exponent. | Fixed `Area.ExponentLaws`, `Area.Root`, `Area.RootIndex`, `Scope.IntegerExponent`, `Scope.FractionExponent`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation`. | Ask why the proposed power must be the stated real root. For example, for positive a and integers m, n with n > 1, the power-of-a-power law gives (a^(m/n))^n = a^m. Explain why the unique positive nth root then determines a^(m/n). Show the radical, its index and the applicable domain. | `real-rational-exponent-relations` | ＋ `real-rational-power-relations` | ＋ `rational-exponent-definition-explanation` |
| `N-RN.A.2-rewrite-radicals-and-rational-powers` — Use exponent laws to rewrite an expression containing radicals or rational powers. | Fixed `Area.ExponentLaws`, `Area.RootIndex`, `Scope.FractionExponent`, `Ability.ProcedureExecution`. Apply label variants [`Area.ArithmeticExpression`] or [`Area.AlgebraicExpression`, `Area.AlgebraicEquivalence`]. | Display an original expression and request an equivalent form using an exponent law. For example, combine ∛4 · 4^(1/2) as 4^(5/6), or simplify √x · x^(1/3) as x^(5/6) for x ≥ 0. Show which denominator gives the root index and keep the original real domain. Include conversion back to a radical. | `real-rational-exponent-relations` | ＋ `real-rational-power-relations` | ＋ `radical-rational-power-rewrite` |
| `N-RN.B.3-explain-rational-sum-closure` — Explain why the sum of rational numbers is rational. | Fixed `Area.OperationClosure`, `Area.Addition`, `Area.RationalNumberCharacterization`, `Scope.RationalNumbers`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation`. | Ask for a general explanation. For arbitrary integer quotients a/b and c/d with b,d ≠ 0, form (ad + bc)/(bd) and justify that its numerator is an integer and its denominator a nonzero integer. | `rational-irrational-operation-results` | ＋ `real-number-operation-results` | ＋ `number-operation-result-proof` |
| `N-RN.B.3-explain-rational-product-closure` — Explain why the product of rational numbers is rational. | Fixed `Area.OperationClosure`, `Area.Multiplication`, `Area.RationalNumberCharacterization`, `Scope.RationalNumbers`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation`. | Ask why multiplying arbitrary rational numbers gives another rational. Establish (a/b)(c/d) = ac/(bd) with integer numerator and nonzero integer denominator, including the case of a zero numerator. | `rational-irrational-operation-results` | ＋ `real-number-operation-results` | ＋ `number-operation-result-proof` |
| `N-RN.B.3-explain-mixed-sum-irrationality` — Explain why adding a rational number to an irrational number preserves irrationality. | Fixed `Area.NumberOperationResultTypes`, `Area.Addition`, `Area.RationalNumberCharacterization`, `Scope.RationalNumbers`, `Scope.IrrationalNumbers`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation`. | Given rational r and irrational x, explain why a rational sum s would force x = s − r to be rational. A proof must connect closure of rational differences to the contradiction with the hypothesis. | `rational-irrational-operation-results` | ＋ `real-number-operation-results` | ＋ `number-operation-result-proof` |
| `N-RN.B.3-explain-mixed-product-irrationality` — Explain why multiplying an irrational number by a nonzero rational number preserves irrationality. | Fixed `Area.NumberOperationResultTypes`, `Area.Multiplication`, `Area.RationalNumberCharacterization`, `Scope.RationalNumbers`, `Scope.IrrationalNumbers`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation`. | State that r is rational and nonzero and x is irrational. A rational product p would give rational x = p/r. Require an explanation of where r ≠ 0 enters and why the conclusion fails at r = 0. | `rational-irrational-operation-results` | ＋ `real-number-operation-results` | ＋ `number-operation-result-proof` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | 0 | 0 |
| `implementationTodos` | 6 | 7 |
| `ontologyTodos` | 0 | n/a |
| `beyondScope` | 0 | n/a |
| `equivalentTargets` | 0 declarations | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

1. **Real rational powers.** In the pinned v0.39.0 ontology, `FractionExponent` specifies the written fractional exponent. `ExponentLaws` supplies the identities and their restrictions. `RootIndex` connects the denominator (in lowest terms) to the index. The definition task additionally uses `Root` because the unique root, with the appropriate sign convention, establishes the value of the power. The real interpretation comes from explicit assumptions on the base, root and exponent. Cover signed rational exponents in the examples. Negative exponents require nonzero bases. For negative bases use reduced fractions with odd denominator for the real-valued cases and apply only identities valid on the stated domain.
2. **Rational closure and mixed operands.** `OperationClosure` expresses closure of ℚ under a binary operation on ℚ. `NumberOperationResultTypes` expresses the conclusion for operands drawn from different number systems, with restrictions on the operand roles. In particular `NumbersWithoutZero` describes a whole numerical context, while r ≠ 0 restricts the rational factor alone. Keep this condition explicit in both the payload and the argument. Each theorem warrants a distinct target because its operation, hypotheses or proof changes.
3. **Explanation as an observable response.** Use the Grade 8 proof pattern of `DeductiveReasoning` with `TextualArticulation`. The learner supplies a reasoned written explanation. Direct arguments and contradiction arguments illustrate suitable proofs. The standard leaves the choice of proof method open.
4. **Static evidence.** Each task can display the hypotheses, requested response and a worked derivation in a question/solution image pair. Definitions, operation-specific theorems and written-reasoning Abilities are eligible in the pinned ontology under `SPEC-3`.

### Implementation Design Decisions

#### Label Ownership

| Target family | Claim / dimension | Expected capability owner | Required artifact evidence |
|---|---|---|---|
| Exponent definition | `Area.ExponentLaws`, `Area.Root`, `Area.RootIndex`, `Scope.IntegerExponent`, `Scope.FractionExponent` | Generator `real-rational-power-relations` | An exact integer power of a fractional power yields the original integer power. The index, radical, sign convention and base assumptions identify the selected real root. |
| Exponent definition | `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | Leaf view `rational-exponent-definition-explanation` | Ask why preserving an integer-exponent law forces the proposed definition. Show a written implication from that law through the root condition to the conclusion. |
| Radical rewrite | `Area.ExponentLaws`, `Area.RootIndex`, `Scope.FractionExponent`; variant `Area.ArithmeticExpression` or `Area.AlgebraicExpression` with `Area.AlgebraicEquivalence` | Generator `real-rational-power-relations` | Original and equivalent exact expressions expose the radical index and rational exponent. Numeric instances have ordinary numbers. Variable instances specify the admissible domain shared by the equivalence. |
| Radical rewrite | `Ability.ProcedureExecution` | Leaf view `radical-rational-power-rewrite` | Ask for an equivalent expression and show the exponent calculation, conversion between the two notations and the resulting expression. |
| Rational closure | `Area.OperationClosure`, `Area.RationalNumberCharacterization`, `Scope.RationalNumbers`, and the applicable `Area.Addition` or `Area.Multiplication` | Generator `real-number-operation-results` | Arbitrary rational operands have integer numerator and nonzero denominator. The operation has an exact quotient representation for the entire stated domain. |
| Mixed operand result | `Area.NumberOperationResultTypes`, `Area.RationalNumberCharacterization`, `Scope.RationalNumbers`, `Scope.IrrationalNumbers`, and the applicable `Area.Addition` or `Area.Multiplication` | Generator `real-number-operation-results` | State the role and number set for each operand, the operation, any nonzero hypothesis and the forced result type. Show why the contrary assumption contradicts the irrational operand's membership. |
| All number-operation arguments | `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | Leaf view `number-operation-result-proof` | Request a written argument valid for arbitrary inputs under the hypotheses. Show an implication and the justification for the conclusion. The question and response format remain the same across operations. |

The existing `numerical-exponent-identities` payload carries a numeric base, integer exponents and the numerator and denominator of the evaluated result. Real root conventions, symbolic bases, admissible domains and exact radical expressions need a different mathematical payload. The proposed `real-rational-power-relations` family can expose the same exact power relations for a definition explanation or an equivalent-form rewrite through separate leaf views. The proof generator carries typed operand hypotheses, operation and exact relationships among them. Its view owns the request to explain or complete the argument (`SPEC-V5`, `SPEC-V6`).

#### Expected Active Matches

No active pairs should be added or removed. All proposed implementation TODOs should have no genuine production path until the reviewed implementation exists.

#### Matching-Diff Review

The pinned ontology gives `FractionExponent`, `OperationClosure` and `NumberOperationResultTypes` no narrower specializations. The current generator/view catalog declares neither of the first two capabilities. Only the integer-quotient generator supplies the third, on its division profile.

1. Inspect `numerical-exponent-identities#numerical-power-law-rewrite` (Grade 8 integer-exponent rules) and `perfect-power-root-evaluation` (root evaluation). Neither provides a combined radical/fractional-exponent rewrite or a derivation of the rational-exponent definition.
2. Inspect `rational-decimal-periodicity-explanation`, `irrational-number-classification` and `integer-quotient-domain-explanation`. They explain decimal periodicity, classify a number or interpret integer division. None provides the required closure or mixed-operand proof under arbitrary inputs. Investigate any reported pair for these TODOs before implementing the plan.

#### Distinctness Review

- Compare the numerical rewrite with `8.EE.A.1-rewrite-integer-powers` and `8.EE.A.2-evaluate-perfect-power-roots`. Fractional exponents and a radical index distinguish the rewrite from the integer-exponent laws, while a value-preserving transformation gives it a different task from evaluating a single root.
- The closure claims share a proof structure but concern different operations. The mixed-operand claims require an irrational operand and establish the result type by the inverse operation. For the product that inverse requires a nonzero rational factor. No pair of these propositions is interchangeable.
- Compare all operation proofs with `8.NS.A.1` characterizations of decimal expansions. A proof about rationality alone does not establish rationality or irrationality of a sum or product. Review `target-distinctness.md` before accepting the authored definitions.

## Open Questions

None.
