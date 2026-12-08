# CCSS High School A-APR Target-Spec Plan

Part of the [consolidated high school plan](ccss-highschool.md), step 2 of its suggested order. `A-APR.B.3-sketch-polynomial-from-zeros` waits for the graphing view of step 4.

## Source Scope

| Leaf | Source quotation |
|---|---|
| `A-APR.A.1` | “Understand that polynomials form a system analogous to the integers, namely, they are closed under the operations of addition, subtraction, and multiplication; add, subtract, and multiply polynomials.” |
| `A-APR.B.2` | “Know and apply the Remainder Theorem: For a polynomial p(x) and a number a, the remainder on division by x – a is p(a), so p(a) = 0 if and only if (x – a) is a factor of p(x).” |
| `A-APR.B.3` | “Identify zeros of polynomials when suitable factorizations are available, and use the zeros to construct a rough graph of the function defined by the polynomial.” |
| `A-APR.C.4` | “Prove polynomial identities and use them to describe numerical relationships. For example, the polynomial identity (x^(2) + y^(2))^(2) = (x^(2 )– y^(2))^(2) + (2xy)^(2 )can be used to generate Pythagorean triples.” |
| `A-APR.C.5` | “Know and apply the Binomial Theorem for the expansion of (x + y)^(n )in powers of x and y for a positive integer n, where x and y are any numbers, with coefficients determined for example by Pascal’s Triangle. (The Binomial Theorem can be proved by mathematical induction or by a combinatorial argument.)” |
| `A-APR.D.6` | “Rewrite simple rational expressions in different forms; write a(x)/b(x) in the form q(x) + r(x)/b(x), where a(x), b(x), q(x), and r(x) are polynomials with the degree of r(x) less than the degree of b(x), using inspection, long division, or, for the more complicated examples, a computer algebra system.” |
| `A-APR.D.7` | “Understand that rational expressions form a system analogous to the rational numbers, closed under addition, subtraction, multiplication, and division by a nonzero rational expression; add, subtract, multiply, and divide rational expressions.” |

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

A bare module id denotes reuse, △ denotes expansion, and ＋ denotes a new module. The proposed ids are relative to the current catalog. Each first-column id is the definition prefix for one builder. List all labels in `addLabels` except the alternatives explicitly marked for `applyLabelVariants`. A module that another high school plan owns is listed bare with that plan. It is new to the catalog and lands with its owner.

| Leaf / competency | Proposed labels and dimensions | Evidence required from a future artifact | Implementation TODO | Generator | View |
|---|---|---|---|---|---|
| `A-APR.A.1-add-polynomials` | `Area.PolynomialExpressionDependence`, `Area.AlgebraicExpressionAddition`, `Ability.ProcedureExecution` | Combine two displayed polynomials into one sum by collecting like powers, including missing powers and cancellation. | `polynomial-operations-and-closure` | ＋ `polynomial-operation-relations` | ＋ `polynomial-operation-calculation` |
| `A-APR.A.1-subtract-polynomials` | `Area.PolynomialExpressionDependence`, `Area.AlgebraicExpressionSubtraction`, `Ability.ProcedureExecution` | Subtract an entire grouped polynomial, preserving each sign when collecting like powers. Show the operands, subtraction and resulting polynomial. | `polynomial-operations-and-closure` | ＋ `polynomial-operation-relations` | ＋ `polynomial-operation-calculation` |
| `A-APR.A.1-multiply-polynomials` | `Area.PolynomialExpressionDependence`, `Area.AlgebraicExpressionMultiplication`, `Ability.ProcedureExecution` | Expand the product of the displayed polynomial factors, combine like powers and give the resulting polynomial. Include products of nonconstant factors. | `polynomial-operations-and-closure` | ＋ `polynomial-operation-relations` | ＋ `polynomial-operation-calculation` |
| `A-APR.D.7-add-rational-expressions` | `Area.RationalExpressionDependence`, `Area.Denominator`, `Area.AlgebraicExpressionAddition`, `Ability.ProcedureExecution` | Add the displayed quotients, construct a common denominator when needed, and retain every original denominator exclusion after simplifying. | `rational-expression-operations-and-closure` | ＋ `rational-expression-operations` | ＋ `rational-expression-calculation` |
| `A-APR.D.7-subtract-rational-expressions` | `Area.RationalExpressionDependence`, `Area.Denominator`, `Area.AlgebraicExpressionSubtraction`, `Ability.ProcedureExecution` | Subtract the displayed quotients using a common denominator, distribute the subtraction over the subtracted numerator, and retain the original admissible inputs. | `rational-expression-operations-and-closure` | ＋ `rational-expression-operations` | ＋ `rational-expression-calculation` |
| `A-APR.D.7-multiply-rational-expressions` | `Area.RationalExpressionDependence`, `Area.Denominator`, `Area.AlgebraicExpressionMultiplication`, `Ability.ProcedureExecution` | Treat both rational expressions as factors, simplify their product and indicate the original excluded inputs even if a denominator factor cancels. | `rational-expression-operations-and-closure` | ＋ `rational-expression-operations` | ＋ `rational-expression-calculation` |
| `A-APR.D.7-divide-rational-expressions` | `Area.RationalExpressionDependence`, `Area.Denominator`, `Area.AlgebraicExpressionDivision`, `Ability.ProcedureExecution` | Form the quotient of the displayed rational expressions using the reciprocal of the divisor. Preserve exclusions from both original denominators and exclude inputs making the divisor zero. | `rational-expression-operations-and-closure` | ＋ `rational-expression-operations` | ＋ `rational-expression-calculation` |
| `A-APR.A.1-polynomial-closure` — Explain closure under polynomial operations by comparison with the integers | `Area.PolynomialExpressionDependence`, `Area.OperationClosure`, `Scope.IntegerNumbers`, `Ability.ConceptGeneralization` | Compare integer and polynomial sums, differences and products. Show why the resulting terms still have nonnegative integer exponents and coefficients in the stated system. A numerical example alone cannot establish closure. | `polynomial-operations-and-closure` | ＋ `polynomial-operation-relations` | ＋ `polynomial-closure-explanation` |
| `A-APR.B.2-interpret-remainder-factor-theorems` — Explain how a remainder connects a function value to a factor | `Area.PolynomialRemainderTheorem`, `Area.PolynomialFactorTheorem`, `Scope.SingleVariable`, `Ability.Interpretation` | Explain why substituting a in p(x) = (x − a)q(x) + r gives p(a) = r and how r = 0 characterizes divisibility in both directions. | `polynomial-division-and-divisibility` | ＋ `polynomial-division-relations` | ＋ `polynomial-remainder-factor-explanation` |
| `A-APR.B.2-find-remainder-by-evaluation` — Determine a remainder using the Remainder Theorem | `Area.PolynomialRemainderTheorem`, `Area.NumericSubstitution`, `Scope.SingleVariable`, `Ability.ProcedureExecution` | Given p, a and divisor x − a, substitute the signed value a and give the resulting value as the remainder. Include nonzero remainders. | `polynomial-division-and-divisibility` | ＋ `polynomial-division-relations` | ＋ `polynomial-remainder-evaluation` |
| `A-APR.B.2-test-polynomial-factor` — Apply the factor criterion to a specified candidate | `Area.PolynomialFactorTheorem`, `Scope.SingleVariable`, `Ability.LogicalInference` | Decide whether x − a divides p from p(a), or infer p(a) = 0 from the given divisibility. Show the premise and the conclusion, including negative decisions where appropriate. | `polynomial-division-and-divisibility` | ＋ `polynomial-division-relations` | ＋ `polynomial-factor-test` |
| `A-APR.B.3-identify-zeros-from-factors` — Identify zeros from an available factorization | `Area.PolynomialExpressionDependence`, `Area.PolynomialFactorTheorem`, `Area.FunctionZeros`, `Scope.SingleVariable`, `Ability.LogicalInference` | Use a supplied factorization to list every zero in the stated domain. Record a repeated zero once in the set and handle factors with no zeros in that domain. | `factored-polynomial-zeros-and-graphs` | ＋ `polynomial-forms` | ＋ `factored-polynomial-zeros` |
| `A-APR.B.3-sketch-polynomial-from-zeros` — Sketch the polynomial function using its zeros | `Area.PolynomialExpressionDependence`, `Area.FunctionZeros`, `Scope.CartesianCoordinateSystem`, `Scope.GraphicalAlgebraicRepresentation`, `Ability.VisualArticulation` | Given the factored polynomial and its real zeros, construct a qualitative graph on axes. Place each intercept and make signs, crossings or touches, and the tails consistent with the factors and leading coefficient. | `factored-polynomial-zeros-and-graphs` | ＋ `polynomial-forms` | `symbolic-function-graphing` (F-IF, twin table) |
| `A-APR.C.4-prove-polynomial-identity` — Prove a polynomial identity | `Area.PolynomialRewriting`, `Scope.DirectProof`, `Ability.DeductiveReasoning` | Establish equality for every permitted input by giving a chain of equalities valid over the stated domain. A worked instance can illustrate the conclusion after the proof. | `polynomial-identity-reasoning` | ＋ `polynomial-forms` | ＋ `polynomial-identity-proof` |
| `A-APR.C.4-describe-identity-consequence` — Use a polynomial identity to describe a numerical relationship | `Area.PolynomialRewriting`, `Ability.Interpretation` plus `applyLabelVariants([[], [Area.NumericSubstitution]])` | Use a supplied identity to explain a numerical relationship. The general task can explain why substituting any admissible integers into a triple-generating formula works. The substitution variant gives specific inputs and asks which numbers stand in the relationship and why. | `polynomial-identity-reasoning` | ＋ `polynomial-forms` | ＋ `polynomial-identity-consequence` |
| `A-APR.C.5-interpret-binomial-expansion` — Explain the general expansion of a positive integer power of a binomial | `Area.BinomialTheorem`, `Scope.IntegerExponent`, `Scope.PositiveExponent`, `Ability.Interpretation` | Explain how the index k determines the coefficient and complementary exponents in each term, from the first pure power to the last. Identify the allowed n. | `binomial-theorem-expansions` | ＋ `binomial-expansions` | ＋ `binomial-expansion-interpretation` |
| `A-APR.C.5-apply-binomial-expansion` — Use the Binomial Theorem to expand a binomial power | `Area.BinomialTheorem`, `Scope.IntegerExponent`, `Scope.PositiveExponent`, `Ability.ProcedureExecution` | For a given positive integer n, select the appropriate binomial coefficients and write all terms with complementary exponents. A row of Pascal’s triangle or binomial coefficient notation can supply the coefficients. | `binomial-theorem-expansions` | ＋ `binomial-expansions` | ＋ `binomial-expansion-execution` |
| `A-APR.D.6-write-quotient-plus-remainder` — Rewrite a rational expression using polynomial quotient and remainder | `Area.PolynomialDivision`, `Area.RationalExpressionDependence`, `Scope.SingleVariable`, `Ability.ProcedureExecution` plus `applyLabelVariants([[], [Scope.DigitalAlgebraTool]])` | From a(x)/b(x), write q(x) + r(x)/b(x), verify a = bq + r and the degree condition (or r = 0), and retain all original exclusions. In a CAS case the exercise shows a meaningful symbolic division command or transcript from which the learner obtains the requested form. | `polynomial-division-and-divisibility` | ＋ `polynomial-division-relations` | ＋ `polynomial-division-rewrite` |
| `A-APR.D.7-rational-expression-closure` — Explain closure of rational expressions by comparison with rational numbers | `Area.RationalExpressionDependence`, `Area.OperationClosure`, `Scope.RationalNumbers`, `Ability.ConceptGeneralization` | Compare quotients of integers with quotients of polynomials. Write the general sum, difference, product and quotient as rational expressions, specifying original exclusions and requiring a nonzero divisor expression for division. | `rational-expression-operations-and-closure` | ＋ `rational-expression-operations` | ＋ `rational-expression-closure-explanation` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | 0 | 0 |
| `implementationTodos` | 19 | 21 |
| `ontologyTodos` | 0 | n/a |
| `beyondScope` | 0 | n/a |
| `equivalentTargets` | 0 declarations | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

1. **Operations on expressions.** The preview adds four eligible Areas under `Area.AlgebraicEquivalence` for the outer operation on expressions. The operation and `Area.PolynomialExpressionDependence` or `Area.RationalExpressionDependence` identify the operands. A.1 uses polynomials of varying degrees. D.7 also requires `Area.Denominator`: learners identify the original denominator expressions, preserve their exclusions after simplification and exclude zeros of a divisor. Since polynomial dependence specializes rational dependence, the rational view must keep the original denominators visible. The action is `Ability.ProcedureExecution`. Grade 7’s rational-coefficient linear expressions cover a narrower family. [Algebraic expression operations #102](https://github.com/christian-bick/edugraph-ontology/issues/102)
2. **Closure and calculation.** The closure tasks ask what stays inside a given system under each allowed operation and why. Their comparison numbers are visible in the prompt. The polynomial exercise uses finite sums of monomials with nonnegative integer exponents over a stated coefficient ring. The rational exercise uses polynomial quotients over a stated coefficient field. It distinguishes a rational expression that is identically zero from an input where a particular divisor evaluates to zero. A quotient needs a nonzero divisor as an algebraic object, and its displayed pointwise domain excludes each input at which that divisor vanishes.
3. **Remainder, factor and zero.** A constant remainder is a function value when the divisor is monic linear. The factor criterion is a biconditional and serves a different decision from computing a numerical remainder. For A-APR.B.3 the factorization is supplied and the output is either the complete zero set or a rough real graph. The factored form determines local signs, multiplicity and leading behavior that constrain a sketch. Give the factored polynomial with the zeros even when the learner receives the zeros as intermediate data.
4. **Identities, examples and tools.** A-APR.C.4 requires a general proof and, separately, interpreting a numerical consequence. The optional substitution variant permits both a general description and an illustrated instance. The Pythagorean triple in the source is illustrative. For A-APR.C.5, interpreting the general pattern and carrying it out at a specified positive integer exponent are independent tasks. Pascal's triangle is one coefficient source. The parenthetical observation identifies possible proofs of the theorem without assigning them as further competencies. For A-APR.D.6, inspection, long division and a symbolic tool are ways to obtain the same quotient and remainder. A static exercise can show an actual symbolic tool exchange and ask the learner to use its result.
5. **Current terminology and ownership.** The implementation builders use eligible descriptors from the pinned ontology. Organization-only families such as `Area.AlgebraicTheorems` do not enter the builders. A label combination describes mathematical content and the elicited learner action under TSPEC-6, TSPEC-13 and TSPEC-14.
6. **Proof and interpretation profiles.** A chain of symbolic equalities valid for every permitted input proves the C.4 polynomial identity. The target carries `Scope.DirectProof` and `Ability.DeductiveReasoning` (C1). The separate consequence task asks what a supplied identity says about numbers and uses `Ability.Interpretation` (C2). B.2 and C.5 also explain given theorems.

### Implementation Design Decisions

#### Label Ownership

| Target family | Claim / dimension | Expected capability owner | Required artifact evidence |
|---|---|---|---|
| A.1 and D.7 calculations | The outer expression-operation Area, plus polynomial or rational dependence and `Area.Denominator` for D.7 | `polynomial-operation-relations`, `rational-expression-operations` | Give both operands, the operation, a verified equivalent expression and the original domain. D.7 includes variable denominators and a divisor with a zero where both original expressions are defined. |
| A.1 and D.7 calculations | `Ability.ProcedureExecution` | `polynomial-operation-calculation`, `rational-expression-calculation` | The learner produces the polynomial result or a rational expression with every original exclusion. The closure views ask for a general argument. |
| A.1 closure | `Area.PolynomialExpressionDependence`, `Area.OperationClosure`, `Scope.IntegerNumbers` | `polynomial-operation-relations` generator | Supply the general sum, difference and product of finite polynomials over the specified coefficient ring, with nonnegative integer exponents and the corresponding integer analogy. |
| A.1 closure | `Ability.ConceptGeneralization` | `polynomial-closure-explanation` view | Elicit the structural reason sums, differences and products stay polynomials, with the analogous property for integers. |
| B.2 and D.6 | `Area.PolynomialRemainderTheorem`, `Area.PolynomialFactorTheorem`, `Area.NumericSubstitution` on their indicated B.2 rows. `Area.PolynomialDivision`, `Area.RationalExpressionDependence` on D.6. `Scope.SingleVariable` throughout. | `polynomial-division-relations` generator | Supply a univariate dividend and nonzero divisor, quotient, remainder and degree witness. For a divisor x − a also supply the exact substitution and resulting divisibility statement. A quotient expression carries its original domain. |
| B.2 explanation | `Ability.Interpretation` | `polynomial-remainder-factor-explanation` view | Ask what p(a) tells us about the division identity and when the divisor is a factor. |
| B.2 remainder computation | `Ability.ProcedureExecution` | `polynomial-remainder-evaluation` view | Require evaluation at the candidate input and a numerical answer explicitly identified as the remainder. |
| B.2 factor test | `Ability.LogicalInference` | `polynomial-factor-test` view | Require a conclusion about a candidate factor or value from the given fact, with the correct direction of the biconditional. |
| B.3 and C.4 | B.3 requires `Area.PolynomialExpressionDependence` and `Area.FunctionZeros`. Identification also requires `Area.PolynomialFactorTheorem` and `Scope.SingleVariable`. C.4 requires `Area.PolynomialRewriting`, with optional `Area.NumericSubstitution` for the numerical application. | `polynomial-forms` generator (owner, O2). A-SSE.A.2 and F-IF.C.7c consume it. | The same exact polynomial representation can carry factors, real zeros and multiplicities or two forms linked by a valid identity. A substituted instance supplies admissible input values explicitly. |
| B.3 zero identification | `Ability.LogicalInference` | `factored-polynomial-zeros` view | Require the complete zero set and its link to the supplied factors. |
| B.3 sketch | `Ability.VisualArticulation`, `Scope.CartesianCoordinateSystem`, `Scope.GraphicalAlgebraicRepresentation` | `symbolic-function-graphing` view (owned by the F-IF plan, twin table) | Use a rough-sketch profile of the shared graphing view. Require a sketch on scaled axes for the stated polynomial and provide a valid example sketch that meets the axis in the prescribed places and manner. |
| C.4 proof | `Scope.DirectProof`, `Ability.DeductiveReasoning` | `polynomial-identity-proof` view | Ask for a general sequence of valid algebraic transformations that carries one side of the identity to the other throughout the stated domain (C1). |
| C.4 application | `Ability.Interpretation` | `polynomial-identity-consequence` view | Ask the learner to explain what numerical relationship follows and how the supplied identity establishes it. |
| C.5 expansion structure | `Area.BinomialTheorem`, `Scope.PositiveExponent`, `Scope.IntegerExponent` | `binomial-expansions` generator | Supply a positive integer exponent, the indexed terms, and the coefficient pattern for that exponent or its general formula. |
| C.5 general rule | `Ability.Interpretation` | `binomial-expansion-interpretation` view | Have the learner explain the coefficient and exponents at an index in the general expansion. |
| C.5 execution | `Ability.ProcedureExecution` | `binomial-expansion-execution` view | Require an actual expansion with all coefficients and powers in the correct places. |
| D.6 quotient form | `Ability.ProcedureExecution` and optional `Scope.DigitalAlgebraTool` | `polynomial-division-rewrite` view | Request the expression in quotient-plus-proper-remainder form. In the tool variant supply a symbolic tool exchange and make its quotient and remainder necessary to the task. |
| D.7 closure | `Area.RationalExpressionDependence`, `Area.OperationClosure`, `Scope.RationalNumbers` | `rational-expression-operations` generator | Supply generic quotients of polynomials, their original domains and the formulas for their sums, differences, products and quotients. State the nonzero-divisor condition and track the common admissible inputs. |
| D.7 closure | `Ability.ConceptGeneralization` | `rational-expression-closure-explanation` view | Ask why the allowed operations produce quotients of polynomials and exactly when division is admissible. |

#### Expected Active Matches

None. The expected change in active pairs is zero added and zero removed. Every implementation TODO must have no genuine production path until the reviewed implementation exists. This plan owns the new `polynomial-forms` generator (O2), which covers exact factored and equivalent polynomial forms. Its B.3 payload also supplies verified zeros for the chosen domain. A-SSE.A.2 uses it for polynomial identities and F-IF.C.7c graphs from it. Quadratic forms belong to `quadratic-equations` in the A-REI plan (O1). Views own the learner action.

#### Matching-Diff Review

1. A probe of the first draft returned no live pairs. Check the revised C.4 proof and interpretation tasks and the two closure tasks in the Pass 2 matching diff. Each closure task asks for an argument about arbitrary operands in a stated domain.
2. `algebra-expression-equivalence#algebra-equivalent-expression-generate` collects affine terms and distributes a scalar. Its current payload supplies neither the general polynomial closure argument nor the rational-expression domain evidence required here.
3. `function-graphs` and `function-qualitative-sketch` currently address a quadratic rate example or a verbal account of piecewise behavior. In B.3 the supplied polynomial factors, locations of real zeros and the hand-drawn structure must agree. For D.6 the result must be the division algorithm's quotient plus a proper remainder over the original divisor. Partial fractions and division by a linear factor to compute a single remainder elicit different work.
4. Check the seven calculation targets against the outer operation on the given expressions. Exchanging the operands changes a subtraction or division problem. In D.7 verify the original denominator and divisor exclusions even when cancellation removes a factor.

#### Distinctness Review

- A.1 and D.7 each ask why a class of expressions is closed under the specified operations. D.7 requires conditions on polynomial denominators and on the divisor. Grade 7’s `7.EE.A.1` performs operations on rational-coefficient linear expressions. A successful calculation on an individual pair supplies insufficient evidence for either general closure argument.
- B.2 tests a supplied candidate and B.3 identifies the full zero set from a supplied factorization. A-SSE.B.3a requires **producing** a useful quadratic factorization to reveal zeros. A supplied factorization, even of the same quadratic, changes the work required. A-REI.D.11's intersection method can also reach numerical solutions but asks for a different construction.
- C.4 establishes a universally valid equality or extracts a numerical consequence. C.5 interprets or executes the specific binomial expansion rule. A-SSE.A.2 uses expression structure to select a rewrite. A shared rewritten expression or an example of a binomial identity cannot by itself support an equivalence declaration.
- `A-APR.B.3-sketch-polynomial-from-zeros` is contained in the factorable variant of F-IF.C.7c, which adds end behavior. Both use `polynomial-forms` and the `symbolic-function-graphing` view and stay distinct definitions (consolidated plan, twin table). A-APR.C.5 and S-CP.B.9 both rest on binomial coefficients. The expansion and the counting task share no module.
- The optional C.4 substitution and D.6 tool each refine a single builder. Inspect identical, contained, overlapping and one-label-adjacent definitions across domains in `target-distinctness.md`. These predictions do not replace review of that report.

## Open Questions

None.
