# CCSS High School A-SSE Target-Spec Plan

Part of the [consolidated high school plan](ccss-highschool.md), step 2 of its suggested order. `A-SSE.B.3a` and `B.3b` wait for the quadratic owner of step 3 (O1), and `A-SSE.B.4` waits for the sequence owner of step 4 (O8).

## Source Scope

The source is the High School Algebra → A-SSE subtree in `public/coverage/ccss-tree.json`. Its parent instruction for A-SSE.A.1 is “Interpret expressions that represent a quantity in terms of its context.” The parent instruction for A-SSE.B.3 is “Choose and produce an equivalent form of an expression to reveal and explain properties of the quantity represented by the expression.”

| Leaf | Source quotation |
|---|---|
| `A-SSE.A.1a` | “Interpret parts of an expression, such as terms, factors, and coefficients.” |
| `A-SSE.A.1b` | “Interpret complicated expressions by viewing one or more of their parts as a single entity.” |
| `A-SSE.A.2` | “Use the structure of an expression to identify ways to rewrite it.” |
| `A-SSE.B.3a` | “Factor a quadratic expression to reveal the zeros of the function it defines.” |
| `A-SSE.B.3b` | “Complete the square in a quadratic expression to reveal the maximum or minimum value of the function it defines.” |
| `A-SSE.B.3c` | “Use the properties of exponents to transform expressions for exponential functions.” |
| `A-SSE.B.4` | “Derive the formula for the sum of a finite geometric series (when the common ratio is not 1), and use the formula to solve problems. For example, calculate mortgage payments.” |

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
| `A-SSE.B.3c-rewrite-exponential-function` ↔ `F-IF.C.8b-interpret-exponential-forms` | Both use the properties of exponents to produce an equivalent form of an exponential function and explain what that form reveals, such as the factor for a new time interval. The builders are identical, including the `Scope.FractionExponent` variant (consolidated plan, twin table). Reading growth or decay from the revealed factor is part of the same explanation. Interpreting the parameters of a contextual model stays with F-LE.B.5. |

### Proposed Ontology TODOs

| Leaf / competency | Ontology package | Missing ontology distinction / proposal |
|---|---|---|
| None. | — | — |

### Proposed Implementation TODOs

A bare module id means reuse, △ means expand, and ＋ means new. New module ids are provisional. Each row gives the prefix to use with `toImplementationTodos`. Shared labels use `addLabels` and the alternatives in a row use one `applyLabelVariants` call. An empty alternative carries only the shared labels. A module that another high school plan owns is listed bare with that plan and the decision ID of the consolidated plan. It is new to the catalog and lands with its owner.

| Leaf / competency | Proposed labels and dimensions | Evidence required from a future artifact | Implementation TODO | Generator | View |
|---|---|---|---|---|---|
| `A-SSE.A.1a-interpret-expression-parts` — explain the meaning of a term, factor, or coefficient in context | `Area.AlgebraicExpression`, `Scope.SymbolicAlgebraicRepresentation`, `Scope.VerbalAlgebraicRepresentation`, `Ability.Interpretation`, `Ability.TextualReception`. Alternatives `[Area.Term]`, `[Area.Factor]`, `[Area.Coefficient]`. | Show a situation, a matching expression and an identified part. In a rental charge, for example, explain what the entire duration-dependent term contributes, or what its coefficient measures in currency per hour. Vary the role being interpreted. | `contextual-expression-interpretation` | ＋ `contextual-algebra-expressions` | ＋ `algebra-contextual-part-interpretation` |
| `A-SSE.A.1b-interpret-composite-quantity` — explain a composite part as one quantity in the larger expression | `Area.AlgebraicExpression`, `Area.Subexpression`, `Scope.SymbolicAlgebraicRepresentation`, `Scope.VerbalAlgebraicRepresentation`, `Ability.Interpretation`, `Ability.TextualReception`. | Give a situation defining the symbols and ask which whole expression acts as a unit and what it does in context. For a balance `P(1+r)^n`, explain that `(1+r)^n` is the accumulated multiplier and why changing the principal alone leaves that multiplier fixed. Include structures other than powers. | `contextual-expression-interpretation` | ＋ `contextual-algebra-expressions` | ＋ `algebra-contextual-part-interpretation` |
| `A-SSE.A.2-identify-structural-rewrite` — identify an available rewrite from the structure of an expression | `Area.AlgebraicExpression`, `Area.AlgebraicEquivalence`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureIdentification`. Alternatives `[]`, `[Area.DistributingLinearCombinations]`, `[Area.DifferenceOfSquaresIdentity]`, `[Area.BinomialSquareIdentities]`. | Give an expression without prescribing the identity. Ask for a possible equivalent rewrite and the feature that makes it available. For example, recognize the squares of `x²` and `y²` in `x⁴ − y⁴` and write `(x² − y²)(x² + y²)`. Accept other valid rewrites that meet the prompt. | `identify-structural-expression-rewrites` | `algebra-expression-equivalence`, `polynomial-forms` (A-APR, O2) | ＋ `algebra-identify-structural-rewrite` |
| `A-SSE.B.3a-factor-to-reveal-zeros` — factor a quadratic and interpret its factors as evidence of its zeros | `Area.AlgebraicFactorization`, `Area.QuadraticExpressionDependence`, `Area.FunctionZeros`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureExecution`, `Ability.Interpretation`. | Present a quadratic function and its domain in expanded form. Ask for a form that reveals its zeros. Show an equivalent product, set each factor to zero, and identify all admissible inputs. Include a repeated factor and distinguish its single distinct zero. | `quadratic-forms-and-function-properties` | `quadratic-equations` (A-REI, O1) | ＋ `quadratic-form-property-reveal` |
| `A-SSE.B.3b-complete-square-for-extremum` — complete the square to explain an extremum | `Area.CompletingSquare`, `Area.QuadraticExpressionDependence`, `Area.FunctionExtrema`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureExecution`, `Ability.Interpretation`. | From the original quadratic find an equivalent `a(x−h)²+k`. Explain how the sign of `a` determines maximum or minimum and report the extremal value `k` separately from the input `h`, on a stated domain containing `h`. | `quadratic-forms-and-function-properties` | `quadratic-equations` (A-REI, O1) | ＋ `quadratic-form-property-reveal` |
| `A-SSE.B.3c-rewrite-exponential-function` — transform an exponential function and interpret what the equivalent form reveals | `Area.ExponentialRewriting`, `Area.ExponentialExpressionDependence`, `Area.ExponentLaws`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureExecution`, `Ability.Interpretation`. Alternatives `[]`, `[Scope.FractionExponent]`. | Ask for a form exposing a specified growth or decay factor. Preserve the same function of the input and explain the new factor's time interval. For an annual factor of 1.15 the exact monthly factor is `1.15^(1/12)`, so the monthly rate is that factor minus one. Distinguish exact equality from rounded approximation. | `rewrite-exponential-function-properties` | ＋ `exponential-function-forms` | ＋ `exponential-form-interpretation` |
| `A-SSE.B.4-derive-finite-geometric-sum` — derive a general finite geometric sum | `Area.FiniteGeometricSum`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.LogicalInference`, `Ability.Formalization`. | Display a general finite progression and ask for a justified formula. A solution may align `S` and `rS`, cancel equal powers, and divide by `1−r`, explicitly using `r ≠ 1` and a positive integer number of terms. | `finite-geometric-sums` | `indexed-sequences` (F-BF, O8) | ＋ `finite-geometric-sum-derivation` |
| `A-SSE.B.4-apply-finite-geometric-sum` — use the formula to solve a problem | `Area.FiniteGeometricSum`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureExecution`. Alternatives `[]`, `[Scope.VerbalAlgebraicRepresentation, Ability.TextualReception]`. | Identify the first term, ratio and number of terms, and use the finite formula. A word problem must depend on its narrative. For a mortgage, specify timing, reconcile principal with the present value of the finite payment stream and solve for the payment. Other cases may ask for the total. | `finite-geometric-sums` | `indexed-sequences` (F-BF, O8) | ＋ `finite-geometric-sum-application` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | 0 | 0 |
| `implementationTodos` | 8 | 15 |
| `ontologyTodos` | 0 | n/a |
| `beyondScope` | 0 | n/a |
| `equivalentTargets` | 1 declaration | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

The A.2 and B.3 structural rewriting tasks ask learners to select a useful form or explain what it reveals. A-APR separately asks for a prescribed outer operation on supplied expressions and uses the released operation Areas.

1. **Part roles and composite quantities.** `Term`, `Factor`, and `Coefficient` describe different structural roles. The component in A.1b can span an expression of any of these kinds. `Subexpression` requires a structurally complete part. It permits a meaning-bearing group even when precedence or a fraction bar conveys its boundaries. The parent standard supplies the contextual interpretation requirement for both leaves.
2. **Method selection and properties of functions.** A.2 requires the learner to recognize a route to an equivalent form. Its unrestricted alternative accommodates other identities, while the named alternatives cover important structure, including an identity applied to compound quantities. B.3 asks for equivalent forms chosen for a specific purpose. Zeros, extrema, and exponential dependence each identify the mathematical property that must remain visible alongside the transformation. A quadratic-function plot by itself leaves out the required rewriting.
3. **Finite formula and application.** `Area.FiniteGeometricSum` in the pinned ontology explicitly covers finite length, arbitrary common ratio other than unity, and the closed form. The infinite convergence condition `abs(r) < 1` would incorrectly exclude valid finite cases. Algebraic derivation and use of the resulting formula require different tasks. A finance setting belongs to the applied examples without restricting the whole competency.
4. **Interpretation Ability (C2).** A.1 uses the situation to interpret a part of a given expression. B.3 explains the property revealed by rewriting. Both carry `Ability.Interpretation`. F-IF.C.8a repeats the B.3a and B.3b rewriting inside a context and uses `Ability.ResultInterpretation` with `Ability.TextualReception`. B.4 asks to derive a formula. It keeps `Ability.LogicalInference` and `Ability.Formalization` and takes no proof-method Scope (C1).

### Implementation Design Decisions

#### Label Ownership

| Target family | Claim / dimension | Expected capability owner | Required artifact evidence |
|---|---|---|---|
| Interpret contextual parts and composite quantities | `Area.AlgebraicExpression`, `Area.Term`, `Area.Factor`, `Area.Coefficient`, `Area.Subexpression` as selected in the builder | `contextual-algebra-expressions` | The expression tree identifies the complete selected part, its role at that level, and the quantity represented. Coefficients are relative to the designated variable part. The companion reuses the exact algebra syntax builders and symbolic rendering. Its context names the quantity on every draw. The Grade 6 producer also emits abstract parameter descriptions and its literal-power contract cannot express the variable period count in a compound balance. |
| Interpret contextual parts and composite quantities | `Scope.SymbolicAlgebraicRepresentation`, `Scope.VerbalAlgebraicRepresentation`, `Ability.TextualReception`, `Ability.Interpretation` | `algebra-contextual-part-interpretation` | One leaf view with a profile per part role (C5). Show the expression and the indispensable quantity description, then ask what the designated term, factor, coefficient or complete nested expression means in that situation. For a composite part, changing the situation can change the interpretation while the expression stays fixed. |
| Identify a structural rewrite | `Area.AlgebraicExpression`, `Area.AlgebraicEquivalence`, selected rewrite Areas | `algebra-expression-equivalence` for current affine identities, `polynomial-forms` (owned by the A-APR plan, O2) for identities in polynomial forms | Both forms represent the same value throughout the stated domain. Distributing a common factor, taking a difference of squares apart, and recognizing a binomial square have distinct structural witnesses. |
| Identify a structural rewrite | `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureIdentification` | `algebra-identify-structural-rewrite` | Show the original symbolic form and elicit a suitable rewrite supported by its structure. Keep the strategy and rewritten form out of the question. |
| Factor for zeros and complete the square for an extremum | `Area.QuadraticExpressionDependence` in both. `Area.AlgebraicFactorization` and `Area.FunctionZeros` for factoring. `Area.CompletingSquare` and `Area.FunctionExtrema` for completing the square. | `quadratic-equations` (owned by the A-REI plan, O1) | One quadratic payload supplies the standard, factored and completed-square forms with a nonzero quadratic coefficient, a declared domain, and exact relationships between factors and zeros or square form and extremum. A-REI.B.4, F-IF.C.8a and N-CN.C.7 use the same payload. |
| Factor for zeros and complete the square for an extremum | `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureExecution`, `Ability.Interpretation` | `quadratic-form-property-reveal` | One leaf view with a factoring profile and a completing-the-square profile (C5). Elicit the transformation and an explanation of how the factors locate precisely the zeros, or how the sign of the squared term and its attainable zero give the extremum. |
| Rewrite exponential functions | `Area.ExponentialExpressionDependence`, `Area.ExponentialRewriting`, `Area.ExponentLaws`, optional `Scope.FractionExponent` | `exponential-function-forms` (owner; F-IF.C.8b consumes it, O3) | Supply equal functions of the same input with valid base and exponent domains. A selected fractional-exponent case explicitly displays the fractional power. |
| Rewrite exponential functions | `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureExecution`, `Ability.Interpretation` | `exponential-form-interpretation` (owner; shared with F-IF.C.8b) | Require an equivalent symbolic form and an explanation of the property it exposes, such as the multiplier for one new interval. |
| Derive and apply finite sums | `Area.FiniteGeometricSum` | `indexed-sequences` (owned by the F-BF plan, O8) | Use a partial-sum profile of the geometric sequence payload. Keep first term, common ratio, finite term count and closed sum consistent. Applied instances carry the exact quantities, unknown and units used by the situation. |
| Derive the formula | `Scope.SymbolicAlgebraicRepresentation`, `Ability.LogicalInference`, `Ability.Formalization` | `finite-geometric-sum-derivation` | Require a general symbolic conclusion with a valid argument, including the condition for division. |
| Apply the formula | `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureExecution`, optional `Scope.VerbalAlgebraicRepresentation` and `Ability.TextualReception` | `finite-geometric-sum-application` | Elicit the parameter identification, substitution, calculation and answer. In the contextual variant the text determines indexing, units or payment timing. |

#### Expected Active Matches

No additions or removals of active pairs are expected. The first draft reported no current pair for any proposed label combination; the matcher was not re-run for this revision. Each implementation TODO must remain without a genuine production path until the reviewed generator and view capabilities exist.

#### Matching-Diff Review

1. Check that the Grade 6 expression-parts view still classifies syntax and the grouped-operand view still explains the enclosing operation. Neither supplies the indispensable story-to-quantity interpretation. The Grade 7 score-context view requires an equivalent-form pair even though it also interprets a coefficient.
2. Inspect the A.2 wildcard and named patterns against `algebra-equivalent-expression-generate`. That leaf prescribes the operation property. The new leaf must elicit recognition of the applicable method.
3. Keep the Grade 8 numeric integer-exponent law path distinct from variable-exponent functions. A quadratic graph, a linear rewrite, and an infinite-series calculation likewise cannot supply the evidence required by B.3 or B.4.
4. `A-SSE.B.3c-rewrite-exponential-function` and `F-IF.C.8b-interpret-exponential-forms` have identical permutations by design. The diff must show one deduplicated target per permutation and the declared equivalence. B.3a and B.3b must stay distinct from the contextual F-IF.C.8a definitions, which differ in `Ability.ResultInterpretation` and `Ability.TextualReception`.

#### Distinctness Review

- A.1a can overlap A.1b when a factor itself is complex. Explaining a term's physical meaning does not require treating a nested expression as a unit, and interpreting a composite unit does not require classifying which kind of part it is. Grade 7's equivalent-form interpretation additionally depends on comparing forms.
- A.2 selects a possible structural rewrite. A-APR.C.4 proves an identity and uses it to describe a numerical relationship. B.3a factors a quadratic to explain its zeros, while A-APR.B.3 uses available factorizations across polynomial degrees and also addresses graph sketching. B.3b obtains an extremal value, while A-REI.B.4a uses completing the square to transform an equation and derive its solution formula.
- F-IF.C.8a repeats the B.3a and B.3b rewriting inside a context. It adds `Ability.TextualReception` and replaces `Ability.Interpretation` with `Ability.ResultInterpretation` (C2), so the definitions are adjacent and stay distinct. N-RN.A.2 rewrites radicals and rational powers and is adjacent to the `Scope.FractionExponent` variant of B.3c. F-BF.A.2 and F-LE.A.2 write geometric sequence rules on the `indexed-sequences` producer that B.4 uses for its partial sums.
- The finite-sum tasks share their mathematics. A correct numerical payment does not establish a general identity, and a derivation alone does not solve a particular payment problem. The only equivalence is `A-SSE.B.3c-rewrite-exponential-function` ↔ `F-IF.C.8b-interpret-exponential-forms`. Review these predictions against `target-distinctness.md` in Pass 2.

## Open Questions

None.
