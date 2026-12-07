# CCSS High School N-CN Target-Spec Plan

Part of the [consolidated high school plan](ccss-highschool.md), step 6 of its suggested order.

## Source Scope

The tracked CCSS tree places these leaves under High School → N-CN. The proposed file is `src/spec/ccss/highschool-n-cn.ts`.

| Leaf | Source quotation |
|---|---|
| `N-CN.A.1` | “Know there is a complex number i such that i^(2) = –1, and every complex number has the form a + bi with a and b real.” |
| `N-CN.A.2` | “Use the relation i^(2) = –1 and the commutative, associative, and distributive properties to add, subtract, and multiply complex numbers.” |
| `N-CN.A.3` | “Find the conjugate of a complex number; use conjugates to find moduli and quotients of complex numbers.” |
| `N-CN.B.4` | “Represent complex numbers on the complex plane in rectangular and polar form (including real and imaginary numbers), and explain why the rectangular and polar forms of a given complex number represent the same number.” |
| `N-CN.B.5` | “Represent addition, subtraction, multiplication, and conjugation of complex numbers geometrically on the complex plane; use properties of this representation for computation. For example, (-1 + Ö3i)^(3) = 8 because (-1 + Ö3i) has modulus 2 and argument 120°.” |
| `N-CN.B.6` | “Calculate the distance between numbers in the complex plane as the modulus of the difference, and the midpoint of a segment as the average of the numbers at its endpoints.” |
| `N-CN.C.7` | “Solve quadratic equations with real coefficients that have complex solutions.” |
| `N-CN.C.8` | “Extend polynomial identities to the complex numbers. For example, rewrite x^(2) + 4 as (x + 2i)(x – 2i).” |
| `N-CN.C.9` | “Know the Fundamental Theorem of Algebra; show that it is true for quadratic polynomials.” |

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
| `N-CN.C.7-solve-complex-quadratic` ↔ `A-REI.B.4b-write-complex-quadratic-roots` | Both ask for the complete solution set of a real-coefficient quadratic with negative discriminant, written as a ± bi. Each competency implies the other, and the builders are identical. A-REI owns the generator and the view (O1). The other A-REI.B.4b definitions, which choose a method or recognize nonreal roots, remain separate. The declaration is authored once and listed in both plans. |

### Proposed Ontology TODOs

| Leaf / competency | Ontology package | Missing ontology distinction / proposal |
|---|---|---|
| None. | — | — |

### Proposed Implementation TODOs

A bare module id means reuse, △ means expand, and ＋ means new. Module names prefixed with ＋ identify the proposed owner. A module owned by another plan is listed with that plan in parentheses. Each prefix below has its own builder. Every builder includes `Scope.ComplexNumbers` in its fixed labels. The remaining labels and variants appear in its row.

| Leaf / competency | Proposed labels and dimensions | Evidence required from a future artifact | Implementation TODO | Generator | View |
|---|---|---|---|---|---|
| `N-CN.A.1-specify-imaginary-unit` — Specify the defining property of the imaginary unit | `Area.ComplexNumberStructure`, `Ability.ConceptSpecification` | Asked what distinguishes the designated imaginary unit i from a real number, give its defining relation i² = −1. | `complex-number-structure` | ＋ `complex-number-structure-relations` | ＋ `imaginary-unit-definition` |
| `N-CN.A.1-express-standard-form` — Express the general form of a complex number | `Area.ComplexNumberStructure`, `Ability.Formalization` | Complete the general expression a + bi and identify a and b as real. Use the real and imaginary parts of a supplied example, including a zero part when applicable. | `complex-number-structure` | ＋ `complex-number-structure-relations` | ＋ `complex-standard-form` |
| `N-CN.A.2-add-complex-numbers` — Add complex numbers using the addition laws | `Area.Addition`, `Area.CommutativeLaw`, `Area.AssociativeLaw`, `Ability.ProcedureExecution` | Reorder and regroup real terms and imaginary terms in a displayed sum, then give its value in standard form. | `complex-arithmetic` | ＋ `complex-arithmetic-relations` | ＋ `complex-arithmetic-calculation` |
| `N-CN.A.2-subtract-complex-numbers` — Subtract complex numbers using the operation laws | `Area.Subtraction`, `Area.CommutativeLaw`, `Area.AssociativeLaw`, `Ability.ProcedureExecution` | Write subtraction as addition of the opposite, reorder and regroup the signed component terms, and obtain the difference. Apply the addition laws to the signed sum. | `complex-arithmetic` | ＋ `complex-arithmetic-relations` | ＋ `complex-arithmetic-calculation` |
| `N-CN.A.2-multiply-complex-numbers` — Multiply complex numbers using the operation laws and i² = −1 | `Area.Multiplication`, `Area.DistributiveLaw`, `Area.CommutativeLaw`, `Area.AssociativeLaw`, `Area.ComplexNumberStructure`, `Ability.ProcedureExecution` | Distribute both binomials, rearrange and group the expanded terms, and use i² = −1 to obtain the real and imaginary parts. | `complex-arithmetic` | ＋ `complex-arithmetic-relations` | ＋ `complex-arithmetic-calculation` |
| `N-CN.A.3-find-conjugate` — Find the complex conjugate | `Area.ComplexConjugation`, `Ability.ProcedureExecution` | Give the conjugate of a + bi, keeping a and reversing the sign of b. | `complex-conjugate-calculations` | ＋ `complex-conjugate-relations` | ＋ `complex-conjugate-calculation` |
| `N-CN.A.3-modulus-by-conjugation` — Find a modulus using a conjugate | `Area.ComplexConjugation`, `Area.ComplexModulus`, `Ability.ProcedureExecution` | Determine the conjugate, form the product of z and its conjugate, and take its nonnegative square root. | `complex-conjugate-calculations` | ＋ `complex-conjugate-relations` | ＋ `complex-conjugate-calculation` |
| `N-CN.A.3-quotient-by-conjugation` — Find a quotient using a conjugate | `Area.ComplexConjugation`, `Area.Division`, `Ability.ProcedureExecution` | Multiply numerator and nonreal denominator by the denominator’s conjugate, simplify the real denominator, and give the quotient in standard form. | `complex-conjugate-calculations` | ＋ `complex-conjugate-relations` | ＋ `complex-conjugate-calculation` |
| `N-CN.B.4-plot-rectangular-form` — Plot a number from rectangular form | `Area.ComplexPlane`, `Ability.VisualArticulation` | Given a + bi, place and label its point at (a,b) using the real and imaginary axes. Include real-axis and imaginary-axis inputs. | `complex-plane-representations` | ＋ `complex-plane-coordinates` | ＋ `complex-plane-point-plot` |
| `N-CN.B.4-plot-polar-form` — Plot a number from polar form | `Area.ComplexPlane`, `Area.ComplexPolarNotation`, `Ability.VisualArticulation` | Use the radius and angle in a polar expression to locate and label the point, including axis points. At radius zero place the origin for any supplied angle. | `complex-plane-representations` | ＋ `complex-plane-coordinates` | ＋ `complex-plane-point-plot` |
| `N-CN.B.4-justify-equivalent-forms` — Explain why rectangular and polar forms describe the same number | `Area.ComplexPlane`, `Area.ComplexPolarNotation`, `Area.PolarCoordinateRepresentation`, `Ability.DeductiveReasoning` | Relate a and b to r cos θ and r sin θ using the axis projections. Explain why the two expressions consequently locate the same complex number. | `complex-plane-representations` | ＋ `complex-plane-coordinates` | ＋ `complex-form-equivalence-explanation` |
| `N-CN.B.5-construct-geometric-sum` — Construct the geometric sum | `Area.ComplexPlane`, `Area.ComplexArithmeticGeometry`, `Area.Addition`, `Ability.VisualArticulation` | Draw the second addend as a displacement starting at the first point and label the resulting sum. | `complex-plane-operations` | ＋ `complex-plane-operation-relations` | ＋ `complex-plane-operation-construction` |
| `N-CN.B.5-compute-geometric-sum` — Compute the sum using the plane representation | `Area.ComplexPlane`, `Area.ComplexArithmeticGeometry`, `Area.Addition`, `Ability.ProcedureExecution` | Use a translation on labeled real and imaginary axes to determine and write the complex sum. | `complex-plane-operations` | ＋ `complex-plane-operation-relations` | ＋ `complex-plane-operation-calculation` |
| `N-CN.B.5-construct-geometric-difference` — Construct the geometric difference | `Area.ComplexPlane`, `Area.ComplexArithmeticGeometry`, `Area.Subtraction`, `Ability.VisualArticulation` | Construct the displacement from subtrahend to minuend and show the corresponding difference based at the origin. | `complex-plane-operations` | ＋ `complex-plane-operation-relations` | ＋ `complex-plane-operation-construction` |
| `N-CN.B.5-compute-geometric-difference` — Compute the difference using the plane representation | `Area.ComplexPlane`, `Area.ComplexArithmeticGeometry`, `Area.Subtraction`, `Ability.ProcedureExecution` | Read the oriented displacement from subtrahend to minuend and compute the complex difference. | `complex-plane-operations` | ＋ `complex-plane-operation-relations` | ＋ `complex-plane-operation-calculation` |
| `N-CN.B.5-construct-geometric-product` — Construct the geometric product | `Area.ComplexPlane`, `Area.ComplexArithmeticGeometry`, `Area.Multiplication`, `Area.ComplexModulus`, `Area.ComplexArgument`, `Ability.VisualArticulation` | Construct and label the image of the first factor after rotation through the second factor’s argument and scaling by its modulus. Mark both quantities on the diagram. Both factors are nonzero, so each argument is defined. | `complex-plane-operations` | ＋ `complex-plane-operation-relations` | ＋ `complex-plane-operation-construction` |
| `N-CN.B.5-compute-geometric-product` — Compute the product using the plane representation | `Area.ComplexPlane`, `Area.ComplexArithmeticGeometry`, `Area.Multiplication`, `Area.ComplexModulus`, `Area.ComplexArgument` with alternatives ∅ or `Area.DeMoivreIdentity`, `Ability.ProcedureExecution` | Multiply the displayed moduli and add the displayed arguments of two nonzero factors to calculate a product. In the power variant, apply the integer-power identity on the polar diagram to multiply the angle and raise the modulus to the power. | `complex-plane-operations` | ＋ `complex-plane-operation-relations` | ＋ `complex-plane-operation-calculation` |
| `N-CN.B.5-construct-geometric-conjugate` — Construct the geometric conjugate | `Area.ComplexPlane`, `Area.ComplexArithmeticGeometry`, `Area.ComplexConjugation`, `Ability.VisualArticulation` | Construct and label the reflected point across the real axis of the complex plane. | `complex-plane-operations` | ＋ `complex-plane-operation-relations` | ＋ `complex-plane-operation-construction` |
| `N-CN.B.5-compute-geometric-conjugate` — Compute the conjugate using the plane representation | `Area.ComplexPlane`, `Area.ComplexArithmeticGeometry`, `Area.ComplexConjugation`, `Ability.ProcedureExecution` | Use reflection in the real axis to read off the conjugate’s real and imaginary parts and write its value. | `complex-plane-operations` | ＋ `complex-plane-operation-relations` | ＋ `complex-plane-operation-calculation` |
| `N-CN.B.6-distance-by-modulus` — Compute distance as the modulus of a difference | `Area.ComplexPlane`, `Area.ComplexModulus`, `Area.CoordinateDistance`, `Area.Subtraction`, `Ability.ProcedureExecution` | With two complex endpoints, form their difference, then compute its modulus as the length of the marked segment. | `complex-plane-segment-measures` | ＋ `complex-plane-segments` | ＋ `complex-plane-segment-calculation` |
| `N-CN.B.6-midpoint-by-average` — Compute a segment midpoint as the average of its endpoints | `Area.ComplexPlane`, `Area.MidpointCalculation`, `Ability.ProcedureExecution` | Average the labeled endpoints as complex numbers, giving the midpoint in a + bi form on the segment. | `complex-plane-segment-measures` | ＋ `complex-plane-segments` | ＋ `complex-plane-segment-calculation` |
| `N-CN.C.7-solve-complex-quadratic` — Solve real-coefficient quadratic equations with nonreal solutions | Complete builder, identical to `A-REI.B.4b-write-complex-quadratic-roots`: `Area.QuadraticExpressionDependence`, `Area.EquationSolving`, `Area.ComplexNumberStructure`, `Scope.ComplexNumbers`, `Scope.SingleVariable`, `Ability.ProcedureExecution` | Solve a real-coefficient quadratic of degree exactly two in one unknown with negative discriminant. Give both nonreal roots in exact form a ± bi. | `complex-quadratic-solutions` | `quadratic-equations` (＋ in A-REI, O1) | `quadratic-complex-roots` (＋ in A-REI) |
| `N-CN.C.8-extend-polynomial-identities` — Extend polynomial identities to complex quantities | Fixed `Ability.ProcedureExecution` and the shared complex domain. Choose one Area per variant from `Area.PolynomialRewriting`, `Area.DifferenceOfSquaresIdentity` and `Area.BinomialSquareIdentities`. | Rewrite a polynomial by specializing an identity at a genuinely complex quantity. Exhibit both sides as identically equal for the variable, including the factorization of x² + 4. | `complex-polynomial-identities` | ＋ `complex-polynomial-identity-relations` | ＋ `complex-polynomial-identity-rewrite` |
| `N-CN.C.9-state-fundamental-theorem` — State the Fundamental Theorem of Algebra | `Area.FundamentalTheoremOfAlgebra`, `Ability.Formalization` | Complete the general theorem for a nonconstant complex polynomial, stating existence of a complex root or its equivalent complete linear factorization with multiplicities. A displayed polynomial with its degree and complete factorization over ℂ illustrates the statement. | `fundamental-theorem-of-algebra` | ＋ `complex-polynomial-identity-relations` | ＋ `fundamental-theorem-statement` |
| `N-CN.C.9-prove-quadratic-case` — Show the Fundamental Theorem of Algebra for quadratics | `Area.FundamentalTheoremOfAlgebra`, `Area.QuadraticExpressionDependence`, `Scope.DirectProof`, `Ability.DeductiveReasoning`, `Ability.TextualArticulation` | Give a general argument in words and equations for complex coefficients and nonzero leading coefficient. Use existence of a complex square root of the discriminant and account for the repeated-root case in the factorization. | `fundamental-theorem-of-algebra` | `quadratic-equations` (＋ in A-REI, O1) | ＋ `quadratic-root-theorem-proof` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | 0 | 0 |
| `implementationTodos` | 25 | 28 |
| `ontologyTodos` | 0 | n/a |
| `beyondScope` | 0 | n/a |
| `equivalentTargets` | 1 declaration | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

1. **Complex-number context.** The pinned `edugraph-ts` v0.39.0 provides `Scope.ComplexNumbers`, `Area.ComplexNumberStructure` and eligible descriptors for the complex plane, polar notation, geometry of arithmetic, conjugation, modulus and the Fundamental Theorem of Algebra. `Area.ComplexNumberFoundations` has constituent children. Every label proposed in the table is structurally eligible under SPEC-3. Each task exposes the role of complex numbers through its notation, the Re and Im axes, or the field in its theorem statement.
2. **The imaginary unit and standard form.** The learner can know the defining relation for i independently of giving the general a + bi form with real components. In the first task the unit i has already been designated. Both i and −i solve t² = −1. In the second the learner expresses arbitrary real and imaginary parts formally, including real or pure imaginary cases.
3. **Arithmetic properties.** The arithmetic tasks expose the operation law in a requested intermediate line. Subtraction first takes the additive inverse of the subtrahend. Multiplication requires two nonzero imaginary terms so the i² substitution changes the result. For a modulus obtained through conjugation, the learner uses z times its conjugate; for a quotient the denominator is nonzero and the same conjugate multiplier preserves the quotient.
4. **Plane representations.** Rectangular and polar plotting elicit graphical constructions. Justifying why they represent the same number elicits a deduction from the coordinate projections. Axis points are required examples within both representation domains. The radius is nonnegative, angles differing by a full turn give the same point, and the origin has no defined argument. Translating, rotating and scaling, and reflecting each produce a distinct operation witness. The source example writes `Ö3i`. Its modulus and angle identify the intended term as √3 i, since −1 + √3 i has modulus 2 and argument 120°. The power variant can use π-based radian measures for `Area.DeMoivreIdentity`. The equivalence explanation claims `Area.PolarCoordinateRepresentation`, the correspondence a = r cos θ and b = r sin θ that its argument uses. The product rows claim `Area.ComplexModulus` and `Area.ComplexArgument`, the two quantities their evidence uses. An argument exists only for a nonzero number, so these builders use nonzero factors. A product with a zero factor has no rotation to show and is left out.
5. **Quadratics and polynomial identities.** For C.7 choose real coefficients with negative discriminant to witness the extension beyond the real solution set. The requested operation is solving the equation, and valid methods include completing the square or applying the quadratic formula. `A-REI.B.4b-write-complex-quadratic-roots` asks for the same complete competency. Both definitions therefore use one builder and are declared equivalent, as the twin table of the consolidated plan records. `Area.ComplexNumberStructure` names the a ± bi form of the answer and `Scope.SingleVariable` the single unknown. For C.8, vary the identity family within one builder. Use the broad `Area.PolynomialRewriting` alternative for other polynomial identities such as the sum of cubes with a nonreal substitution, and use the exact square-identity descriptors for their respective tasks. The variable identity must hold for all admissible inputs. A numerical equality at a single substitution in the free variable cannot establish that identity.
6. **The theorem and its quadratic case.** C.9 includes knowing the theorem for general degree and establishing it for arbitrary quadratics. The proof may use the quadratic formula and existence of a square root of every complex discriminant. A nonzero discriminant gives distinct roots, and a zero discriminant gives a repeated root. The source verb is *show*, and the artifact demands a complete general argument. The learner must explain in words why the factorization accounts for both roots, including multiplicity. The proof carries `Scope.DirectProof` with `Ability.DeductiveReasoning` and `Ability.TextualArticulation` (C1). A worked instance with numerical coefficients supplies evidence for C.7 when it asks the learner to solve the equation and has nonreal solutions.

### Implementation Design Decisions

#### Label Ownership

The generator and view columns of each implementation row identify the positive capability owners named below. Each generator owns the row’s listed Areas and `Scope.ComplexNumbers`. The view at the end of the row owns the stated Ability as an invariant and exposes the row’s evidence. Each construction, calculation, formalization, and proof that changes the learner action has its own leaf. Rows that differ only in an Area share one leaf with a profile per row (C5). A shared module can use the same action on different operations, with the original mathematical operation supplied in its typed payload.

| Target family | Claim / dimension | Expected capability owner | Required artifact evidence |
|---|---|---|---|
| Domain across all rows | `Scope.ComplexNumbers` | The generator named in each implementation row | A genuinely complex operand, Re and Im plane, or explicitly stated complex domain. Purely real plotted inputs retain the Im axis and the representation in ℂ. |
| A.1 structural facts | `Area.ComplexNumberStructure` | `complex-number-structure-relations` | The defining equation of i and the general a + bi structure, respectively. |
| A.1 specifying / expressing | `Ability.ConceptSpecification`, `Ability.Formalization` | `imaginary-unit-definition` / `complex-standard-form` | Specify i’s defining property / write the arbitrary complex number using real components. |
| A.2 arithmetic | `Area.Addition`, `Area.Subtraction`, `Area.Multiplication`, `Area.CommutativeLaw`, `Area.AssociativeLaw`, `Area.DistributiveLaw`, `Area.ComplexNumberStructure` | `complex-arithmetic-relations` | The generator supplies the operation, nonreal components and exact property-preserving rearrangements appropriate to that operation. |
| A.2 executing arithmetic | `Ability.ProcedureExecution` | `complex-arithmetic-calculation` | Carry out the visible rearrangement, regrouping or distribution and complete the result. |
| A.3 conjugate methods | `Area.ComplexConjugation`, `Area.ComplexModulus`, `Area.Division` | `complex-conjugate-relations` | The data bind the actual conjugate and its exact relationship to the requested result. |
| A.3 executing the method | `Ability.ProcedureExecution` | `complex-conjugate-calculation` | One calculation view with a profile per requested quantity (C5): give the conjugate, compute the magnitude through the conjugate product, or divide through a conjugate multiplier. |
| B.4 coordinate representations | `Area.ComplexPlane`, `Area.ComplexPolarNotation`, `Area.PolarCoordinateRepresentation` | `complex-plane-coordinates` | One point has exact component and radius–angle data, including the zero-radius case, linked by a = r cos θ and b = r sin θ. The view exposes the representation requested. |
| B.4 plotting / explaining | `Ability.VisualArticulation`, `Ability.DeductiveReasoning` | `complex-plane-point-plot` / `complex-form-equivalence-explanation` | The plotting view asks for a constructed point and has a profile for rectangular and for polar input (C5). The explanation leaf requires the two projection equalities and a conclusion about equality of the represented numbers. |
| B.5 geometric operations | `Area.ComplexPlane`, `Area.ComplexArithmeticGeometry`, `Area.Addition`, `Area.Subtraction`, `Area.Multiplication`, `Area.ComplexConjugation`, `Area.ComplexModulus`, `Area.ComplexArgument`, `Area.DeMoivreIdentity` | `complex-plane-operation-relations` | The stated operation and exact plane transformation agree, including rotation plus dilation for a product and the repeated-product relation on the power variant. Product instances carry the modulus and argument of each nonzero factor. |
| B.5 construction / computation | `Ability.VisualArticulation`, `Ability.ProcedureExecution` | `complex-plane-operation-construction` / `complex-plane-operation-calculation` | Draw the image of the operation on the plane / compute its value from the geometric relationship. |
| B.6 segment measures | `Area.ComplexPlane`, `Area.ComplexModulus`, `Area.CoordinateDistance`, `Area.Subtraction`, `Area.MidpointCalculation` | `complex-plane-segments` | Labeled complex endpoints support their difference, modulus and average. Each task selects the quantities in its row. |
| B.6 measuring | `Ability.ProcedureExecution` | `complex-plane-segment-calculation` | One calculation view with a distance and a midpoint profile (C5, O11): use the modulus of the difference, or average the endpoint values to give the marked segment’s midpoint. |
| C.7 complex solutions | `Area.QuadraticExpressionDependence`, `Area.EquationSolving`, `Area.ComplexNumberStructure`, `Scope.ComplexNumbers`, `Scope.SingleVariable` | `quadratic-equations` (A-REI, O1) | A real-coefficient quadratic in one unknown and both exact nonreal roots in the form a ± bi. Only the negative-discriminant profile declares the complex claims. |
| C.7 solving | `Ability.ProcedureExecution` | `quadratic-complex-roots` (A-REI) | Solve the displayed equation and give the entire solution set. |
| C.8 identities | `Area.PolynomialRewriting`, `Area.DifferenceOfSquaresIdentity`, `Area.BinomialSquareIdentities` | `complex-polynomial-identity-relations` | The original and rewritten polynomials follow from the selected identity over complex quantities. |
| C.8 rewriting | `Ability.ProcedureExecution` | `complex-polynomial-identity-rewrite` | Apply the identity and write the resulting equivalent polynomial form. |
| C.9 theorem content | `Area.FundamentalTheoremOfAlgebra`, `Area.QuadraticExpressionDependence` | `complex-polynomial-identity-relations` / `quadratic-equations` (A-REI, O1) | The statement covers arbitrary positive degree and multiplicity and is illustrated by a polynomial with its complete linear factorization. The quadratic proof uses general complex coefficients and the general root and factor witnesses. |
| C.9 stating / proving | `Ability.Formalization` / `Ability.DeductiveReasoning`, `Ability.TextualArticulation`, `Scope.DirectProof` | `fundamental-theorem-statement` / `quadratic-root-theorem-proof` | Complete a correctly quantified theorem statement / explain in words how the quadratic case follows from square-root existence and the factorization. |

Module ownership across plans (O1, O11):

- `quadratic-equations` and `quadratic-complex-roots` belong to the A-REI plan. This plan no longer proposes `real-quadratic-root-relations`, `complex-quadratic-solve` or `quadratic-root-proof-relations`. The quadratic proof uses the general-coefficient profile behind `A-REI.B.4a-derive-quadratic-formula`. That profile must admit complex coefficients and the repeated-root case.
- C.8 and the C.9 theorem-statement task share `complex-polynomial-identity-relations`. Each example supplies a nonconstant polynomial in one variable over ℂ, an identity that rewrites it, its degree and its complete linear factorization with multiplicities. The C.8 prompt asks the learner to apply the identity and may stop at an intermediate factorization. The C.9 prompt shows the factored example and asks the learner to state the theorem for every nonconstant complex polynomial.
- N-CN.B.6 keeps `complex-plane-segments` for the complex representation. The coordinate-segment payloads of G-GPE.B (`directed-segment-ratios`, `coordinate-polygons`) and the live `pythagorean-coordinate-distance` family stay with Geometry.

#### Expected Active Matches

The expected matching diff adds and removes no active generator/view pairs. Each proposed implementation TODO must have no genuine production path until its reviewed implementation supplies the required capabilities. In the pinned ontology `Scope.ComplexNumbers` has no specialization descendants. A query of the complete production generator and view model catalogs found no positive capability satisfying that required label. `N-CN.C.7-solve-complex-quadratic` gains its path together with its equivalent, when the A-REI plan delivers `quadratic-equations#quadratic-complex-roots`.

#### Matching-Diff Review

1. Check that real rational arithmetic and coordinate plotting cannot satisfy a complex-number request. `rational-operation-contexts` fixes rational inputs and `coordinate-points` produces ordered coordinate pairs. Neither interprets an imaginary unit or a complex operation.
2. Inspect `pythagorean-coordinate-distance` and `radical-equation-solution-notation`. A real Cartesian distance or a radical equation alone cannot realize the modulus-of-difference task or the real-coefficient quadratic with nonreal roots.
3. Existing `algebra-expression-equivalence` profiles rewrite real linear expressions. A polynomial identity over complex quantities must retain both its domain and the symbolic identity across every free-variable value.
4. Future geometry leaves that also match the A.3 conjugate request must elicit the conjugate itself. A future geometric calculation of a conjugate may genuinely do so. Confirm that a drawing-only request stays on its construction leaf.
5. `quadratic-equations` also serves the real-root tasks of A-REI.B.4. Confirm that a real-root solve cannot satisfy C.7 and that `quadratic-root-theorem-proof` is reached only through the general-coefficient profile.
6. `coordinate-point-plotting` and `pythagorean-coordinate-distance` are rendering parents for the B.4 plot and the B.6 distance (`IMPL-V9`). They must not become producers for the complex targets.
7. The shared views `complex-conjugate-calculation`, `complex-plane-point-plot` and `complex-plane-segment-calculation` select their profile from the generator's Area. Confirm that each target reaches only the profile of its own row.

#### Distinctness Review

- The conjugate, modulus-by-conjugation, and quotient-by-conjugation requests add independent mathematical requirements. Within B.5, sibling operations differ in operation label and the construction/calculation pair differs in Ability. Within B.4, polar plotting and explanation share the plane and polar notation, while the latter must justify equality of both forms. These are expected neighboring definitions.
- Arithmetic difference and plane distance both involve subtraction, but a plane distance requires a scalar modulus. C.7 obtains roots of a specified quadratic, C.8 transforms identities, and C.9 requires a theorem statement or a general proof. A statement that quadratic factors exist does not require the work of solving a particular equation.
- `N-CN.C.7-solve-complex-quadratic` and `A-REI.B.4b-write-complex-quadratic-roots` are identical by design and declared equivalent. `A-REI.B.4b-identify-nonreal-quadratic-roots` only classifies and stays distinct.
- N-CN.B.6 is adjacent to the coordinate-segment targets of G-GPE.B.6 and B.7 and to the live `pythagorean-coordinate-distance` task (O11). `Area.ComplexPlane`, `Area.ComplexModulus` and the complex domain keep them distinct.
- C.8 is adjacent to the real identity rewrites of A-SSE.A.2 and A-APR.C.4. The complex domain and a genuinely complex quantity distinguish it.
- Review `target-distinctness.md` against the approved plan in Pass 2. These predictions do not replace the report.

## Open Questions

None.
