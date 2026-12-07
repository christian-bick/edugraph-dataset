# CCSS High School Consolidated Plan

This plan combines the 22 Pass 1 target-spec plans for the five CCSS high school conceptual
categories. The plans were drafted on separate branches
([#20 Algebra](https://github.com/christian-bick/edugraph-dataset/pull/20),
[#21 Geometry](https://github.com/christian-bick/edugraph-dataset/pull/21),
[#22 Number and Quantity](https://github.com/christian-bick/edugraph-dataset/pull/22),
[#23 Functions](https://github.com/christian-bick/edugraph-dataset/pull/23),
[#24 Statistics and Probability](https://github.com/christian-bick/edugraph-dataset/pull/24))
and revised here after a review of each branch and of the five branches together.

This document owns the decisions that span categories and the suggested order of work. Each
domain plan owns its dispositions, labels and module rows, and cites the decisions below by ID.

Baseline: commit `9e622378` with `edugraph-ts@0.39.0`. Module reuse was judged by reading the
current specs. The production matcher was not re-run, so every statement about matches is a
prediction that Pass 2 must verify.

Status: awaiting review. [Open Decisions](#open-decisions) lists what needs approval before
Pass 2 starts.

## Domain Plans

The plans cover all 179 high school leaves. The counts are the definitions or entries of each
plan's Disposition Summary. A cross-category equivalence is declared in both plans, so the
total counts the two cross-category pairs twice.

| Step | Domain plan | Leaves | Active definitions | Implementation TODOs | Ontology TODOs | Equivalences |
|---:|---|---:|---:|---:|---:|---:|
| 1 | [N-RN · The Real Number System](ccss-highschool-n-rn.md) | 3 | 0 | 6 | 0 | 0 |
| 1 | [N-Q · Quantities](ccss-highschool-n-q.md) | 3 | 0 | 6 | 3 | 0 |
| 2 | [A-SSE · Seeing Structure in Expressions](ccss-highschool-a-sse.md) | 7 | 0 | 8 | 0 | 1 |
| 2 | [A-APR · Arithmetic with Polynomials and Rational Expressions](ccss-highschool-a-apr.md) | 7 | 0 | 19 | 0 | 0 |
| 3 | [A-REI · Reasoning with Equations and Inequalities](ccss-highschool-a-rei.md) | 13 | 2 | 21 | 2 | 3 |
| 3 | [A-CED · Creating Equations](ccss-highschool-a-ced.md) | 4 | 0 | 7 | 0 | 0 |
| 4 | [F-IF · Interpreting Functions](ccss-highschool-f-if.md) | 14 | 0 | 24 | 1 | 1 |
| 4 | [F-BF · Building Functions](ccss-highschool-f-bf.md) | 10 | 0 | 20 | 0 | 0 |
| 5 | [F-LE · Linear, Quadratic, and Exponential Models](ccss-highschool-f-le.md) | 7 | 1 | 11 | 0 | 1 |
| 6 | [N-CN · The Complex Number System](ccss-highschool-n-cn.md) | 9 | 0 | 25 | 0 | 1 |
| 6 | [N-VM · Vector and Matrix Quantities](ccss-highschool-n-vm.md) | 15 | 0 | 34 | 0 | 0 |
| 7 | [G-CO · Congruence](ccss-highschool-g-co.md) | 13 | 1 | 32 | 7 | 1 |
| 8 | [G-SRT · Similarity, Right Triangles, and Trigonometry](ccss-highschool-g-srt.md) | 12 | 0 | 20 | 0 | 0 |
| 8 | [G-C · Circles](ccss-highschool-g-c.md) | 5 | 0 | 13 | 0 | 0 |
| 9 | [G-GPE · Expressing Geometric Properties with Equations](ccss-highschool-g-gpe.md) | 7 | 0 | 11 | 0 | 0 |
| 9 | [G-GMD · Geometric Measurement and Dimension](ccss-highschool-g-gmd.md) | 4 | 4 | 8 | 0 | 1 |
| 9 | [G-MG · Modeling with Geometry](ccss-highschool-g-mg.md) | 3 | 0 | 1 | 3 | 0 |
| 10 | [F-TF · Trigonometric Functions](ccss-highschool-f-tf.md) | 9 | 0 | 15 | 0 | 0 |
| 11 | [S-ID · Interpreting Categorical and Quantitative Data](ccss-highschool-s-id.md) | 11 | 4 | 14 | 0 | 3 |
| 11 | [S-CP · Conditional Probability and the Rules of Probability](ccss-highschool-s-cp.md) | 9 | 2 | 14 | 0 | 1 |
| 12 | [S-IC · Making Inferences and Justifying Conclusions](ccss-highschool-s-ic.md) | 6 | 1 | 8 | 0 | 1 |
| 12 | [S-MD · Using Probability to Make Decisions](ccss-highschool-s-md.md) | 8 | 0 | 10 | 2 | 0 |
| | **Total** | **179** | **15** | **327** | **18** | **14** |

Compared with the five original branches, the set holds 15 active definitions instead of 11,
327 implementation TODOs instead of 322, 18 ontology entries in 12 packages instead of 22 in
14, and 14 equivalence declarations instead of 6. It proposes 77 new generators instead of 94
and 207 new views instead of 240, and it expands 24 live generators instead of 17. The domain
plans originally raised 29 questions.

## Why Consolidate

The five branches were planned in isolation. No plan referenced a standard from another
category. Across 322 implementation rows, no generator was named by more than one branch and
no label set was shared by two branches. The same mathematics was therefore planned two to
four times under different labels and modules, for example quadratics in A-SSE, A-REI, F-IF
and N-CN. The distinctness check compares label sets, so it would not have reported these
duplicates. They would have shipped as parallel targets that give one rendered task two label
sets.

## Shared Conventions

### C1. Proof profile

A competency whose source verb is *prove* carries the Area labels of the claim,
`Ability.DeductiveReasoning`, `Ability.TextualArticulation` and one descendant of
`Scope.ProofMethod`. Use `Scope.DirectProof` unless the task fixes another method, such as
`Scope.ProofByContradiction` for the mixed rational and irrational operands of N-RN.B.3 or
`Scope.DisproofByCounterexample` in N-VM.C.9.

The proof-method Scope separates a formal proof from the Grade 8 informal arguments, which
carry the theorem Area with `DeductiveReasoning` and `TextualArticulation` (for example
`8.G.A.5`). A competency whose verb is *derive*, *explain why*, *show* or *verify* keeps the
Ability that fits its response. It takes a proof-method Scope only when the artifact demands
a complete proof.

The original plans used five profiles across 46 proof rows. G-CO already follows C1. The
*prove* rows of A-APR, A-REI, F-LE, F-TF, G-SRT, G-C, G-GPE, N-RN and N-CN are aligned to it.

### C2. Interpretation Abilities

- `Ability.Interpretation` explains the meaning of given or rewritten information: the parts
  of an expression, a parameter, a graph feature, a display. Grade 8 precedents are
  `8.F.B.4-interpret-rate-and-initial-value` and the statistical model parameters of `8.SP.A.3`.
- `Ability.ResultInterpretation` explains what a result means for the question that produced
  it: the solution of a contextual model, a computed statistic, an estimate, a simulation
  outcome. Grade 7 precedents are the contextual sum, product and quotient targets.

Two definitions of the same competency use the same Ability. A definition that adds a context
to a context-free sibling may differ in exactly this Ability, together with the reception
Ability that the context requires.

### C3. Reuse of Grade 6–8 targets

Every high school competency is checked against the live Grade 6–8 targets.

1. Where the complete competency is identical, the plan proposes an active target with the
   same builder and declares the equivalence (`TSPEC-8`).
2. Where high school extends a live task, the shared part keeps the live labels, generator
   and views. Permutations that render the same task then carry one label set.
3. No row gives a live artifact a second, different label set.

When a Grade 8 task covers part of a broader competency, the plan records the overlap
in the matching review. F-BF.A.1a uses one target for writing an explicit rule from a
context. Its affine case shares the Grade 8 labels and pair. Quadratic, exponential and
rational rules are variants of the same target. A recurrence needs an initial condition and update
rule. An ordered calculation asks for a procedure. Each has a separate target (decision 5).

F-IF.A.1 keeps classification of assignments between sets as one ontology TODO. The
single-output criterion applies equally to numeric and nonnumeric assignments. Grade 8
already covers the numeric part of this broader target.

### C4. Constructions

Construction targets share one contract for the view `euclidean-construction-drawing`:
`Ability.ProcedureExecution` and `Ability.VisualArticulation`, crossed with the construction
method. This follows `7.G.A.2-draw-constrained-figures`.

The result is labelled with the most specific eligible descriptor of the constructed
configuration. A theorem label is truthful where the construction applies that theorem and
the artifact shows its configuration. `Area.TriangleCircumcenterTheorem` is defined as the
concurrency of the perpendicular bisectors at the circumcircle's center, which is what the
circumcircle construction produces.

Consequences:

- G-C.A.3 and A.4 keep their theorem labels and adopt the method dimension and the shared
  Ability contract. They use only the straightedge-and-compass methods, because folding cannot
  draw the circle.
- The perpendicular-bisector construction of G-CO.D.12 becomes an implementation TODO with
  `Area.PerpendicularBisectorTheorem`, `Area.PerpendicularityRelation` and `Area.LineSegment`.
- Segment bisection, angle bisection and the inscriptions of G-CO.D.13 remain ontology TODOs.
  No eligible descriptor names a bisected result or a regular inscription.

### C5. One leaf view per task

A leaf view belongs to an Ability-driven task and its response format (`SPEC-V6`). Rows
with the same action and response format can share a view when their Area or Scope labels
distinguish the variants.
`scientific-notation-calculation` is the catalog precedent. In Geometry, one view
`euclidean-theorem-proof`, owned by G-CO, serves the named-theorem proofs of G-CO, G-SRT and
G-C.

### C6. Technology Scopes

A tool Scope is claimed only where the standard names technology and the artifact shows the
tool. The tool is a variant of the hand-method competency, not a second competency. One view
`calculator-expression-evaluation`, owned by F-LE.A.4, serves the numeric evaluations of F-LE
and F-TF.B.7.

| Scope | Use |
|---|---|
| `Scope.DigitalGraphingTool` | graphing a function (F-IF, F-BF) |
| `Scope.DigitalAlgebraTool` | computer algebra and matrix computation (A-APR, A-REI) |
| `Scope.NumericalCalculator` | numeric evaluation (F-LE, F-TF, S-ID) |
| `Scope.Spreadsheet`, `Scope.StatisticalTool` | data analysis (S-ID) |
| `Scope.DigitalGeometryTool` | constructions (G-CO) |

## Payload Ownership

Each payload family has one owning generator. The plan that owns it lists it as `＋` or `△`.
A consuming plan lists the owner's id as its generator and names the owning plan.

| ID | Payload | Owner | Consumers and change |
|---|---|---|---|
| O1 | Quadratic in one variable with standard, factored and completed-square form, discriminant, real or complex roots | `＋ quadratic-equations` (A-REI.B.4) | A-SSE.B.3a/b (was `＋ polynomial-forms`), F-IF.C.8a (was △ `function-graphs`), N-CN.C.7 (was `＋ real-quadratic-root-relations`), N-CN.C.9 quadratic case (was `＋ quadratic-root-proof-relations`), and the quadratic case of A-CED.A.1. The owner also supplies a contextual profile with quantities, units and an admissible domain for F-IF.C.8a. |
| O2 | Factored polynomial of higher degree with zeros and end behavior | `＋ polynomial-forms` (A-APR.B.3) | F-IF.C.7c graphs from this producer. `function-graphs` gets no second factored-polynomial payload. The owner also supplies polynomials without a usable factorization for the end-behavior variant. |
| O3 | Exponential expression in equivalent forms | `＋ exponential-function-forms` (A-SSE.B.3c) | F-IF.C.8b (was △ `function-graphs`). One view `exponential-form-interpretation`, owned by A-SSE. |
| O4 | Linear and exponential growth laws, situations and parameters | `＋ growth-model-laws` (F-LE), with live `signed-affine-quantity` for affine models | F-LE.A.1, A.2 and B.5. The described exponential rules in F-BF.A.1a and A-CED.A.2 use `growth-model-laws` with the O15 equation view. A-CED.A.1 also uses its exponential contexts. Affine model construction reuses the Grade 8 pair (C3). |
| O5 | Function graphs and their features | △ `function-graphs` (F-IF) | Keeps graphing and feature reading. Equivalent-form algebra moves to O1–O3. |
| O6 | Sinusoid with amplitude, period and midline | `＋ sinusoidal-model-relations` (F-TF.B.5) | F-IF.C.7e trigonometric graph |
| O7 | Function with a restricted invertible branch | `＋ invertible-function-relations` (F-BF.B.4) | F-TF.B.6 as a trigonometric profile (was `＋ trigonometric-branch-relations`) |
| O8 | Indexed sequences, arithmetic and geometric, recursive and explicit | `＋ indexed-sequences` (F-BF.A.2) | F-IF.A.3, F-BF.A.1a, F-LE.A.2. A-SSE.B.4 uses a partial-sum profile (was `＋ finite-geometric-sums`). |
| O9 | Matrices: entrywise pair, row–column product, square matrix with determinant and inverse | `＋ matrix-entrywise-pair`, `＋ matrix-product-pair`, `＋ square-matrix-invertibility` (N-VM.C) | `coordinate-vector-pair` and `matrix-vector-map` become shape profiles, and their views are shared the same way. `square-matrix-invertibility` carries the explicit inverse, so `A-REI.C.9-find-matrix-inverse` uses it. `＋ matrix-linear-systems` keeps system encoding and solving (A-REI.C.8, C.9). |
| O10 | Right triangle with side ratios | `＋ right-triangle-ratio-relations` (G-SRT.C) | F-TF.A.3 special angles as a profile (was `＋ special-right-triangle-relations`) |
| O11 | Coordinate segments and polygons | live `pythagorean-coordinate-distance` family, `＋ directed-segment-ratios`, △ `coordinate-polygons` (G-GPE.B) | N-CN.B.6 keeps `＋ complex-plane-segments` for the complex representation, with one view for distance and midpoint (C5). |
| O12 | Circle and conic equations | `＋ coordinate-conic-relations` (G-GPE.A) | The circle instances of A-REI.D.10 and the line–circle example of A-REI.C.7 reuse its equation type. |
| O13 | Bivariate observations with a fitted model | △ `bivariate-measurements` (S-ID) | S-ID.B.6 and C.8 (was `＋ bivariate-fitted-functions`, `＋ bivariate-linear-correlation`). Function-family labels follow O4. |
| O14 | Study narratives: design, randomization and reported evidence | `＋ study-design-cases` (S-ID.C.9) | S-IC.B.3 and B.6 (was `＋ association-causation-studies`, `＋ study-design-cases`, `＋ statistical-report-evidence` as three generators) |
| O15 | Quadratic and rational rules for a dependent quantity in a described situation | ＋ `quadratic-rational-contexts` (A-CED.A.2). Both views use its named quantities, admissible inputs, explicit rule and a checked example. | △ `algebra-dependent-equation-model` asks for the equation. ＋ `context-function-calculation-steps` (F-BF.A.1a) asks for an ordered procedure. F-BF uses both families in both views. A-CED.A.2 shares the quadratic equation task. A rational rule retains its original domain restrictions and has an input-dependent denominator after simplification. Affine steps use `algebra-covariation`, and affine explicit rules use the Grade 8 pair (C3). The equation view also accepts exponential contexts from O4. |
| O16 | Exponential and logarithmic inverse pair | `＋ exponential-logarithm-relations` (F-BF.B.5) | F-LE.A.4 with a model-equation profile |

## Cross-Category Twins

| Pair | Relation | Disposition |
|---|---|---|
| `A-SSE.B.3c` ↔ `F-IF.C.8b` | Same complete competency | Identical builder: `Area.ExponentialRewriting`, `Area.ExponentialExpressionDependence`, `Area.ExponentLaws`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureExecution`, `Ability.Interpretation`, with the variants none and `Scope.FractionExponent`. Declared equivalence. A-SSE owns the view. |
| `A-REI.B.4b-write-complex-quadratic-roots` ↔ `N-CN.C.7-solve-complex-quadratic` | Same complete competency | Identical builder: `Area.QuadraticExpressionDependence`, `Area.EquationSolving`, `Area.ComplexNumberStructure`, `Scope.ComplexNumbers`, `Scope.SingleVariable`, `Ability.ProcedureExecution`. Declared equivalence. A-REI owns generator and view. |
| `A-SSE.B.3a`, `B.3b` ↔ `F-IF.C.8a` | F-IF adds a context | Distinct. Same Areas and generator (O1). F-IF.C.8a adds `Ability.TextualReception` and uses `Ability.ResultInterpretation` (C2). |
| `A-APR.B.3-sketch-polynomial-from-zeros` ↔ `F-IF.C.7c` | F-IF adds end behavior | Distinct. Shared generator (O2) and the F-IF view `symbolic-function-graphing`. |
| G-SRT.C.6–C.8 ↔ F-TF.A.3 | Adjacent | Distinct. Shared generator (O10). |
| G-C.B.5 radian definition ↔ F-TF.A.1 | Adjacent | Distinct. Both carry `Scope.RadianScale`. No shared module. |
| N-RN.A.2 ↔ the `Scope.FractionExponent` variant of A-SSE.B.3c | Adjacent | Distinct. N-RN lands first. |
| A-APR.C.5 ↔ S-CP.B.9 | Adjacent through `Area.BinomialCoefficient` | Distinct. No shared module. |
| F-LE.A.2 ↔ `8.F.B.4` | One equivalent target and one partial overlap | Writing an affine rule from a described relationship is equivalent to `8.F.B.4-construct-linear-model` and also appears in F-BF.A.1a. Given two observations, F-LE.A.2 requires the learner to write the resulting equation. Grade 8 supplies the parameter calculation in `8.F.B.4-determine-rate-and-initial-value`. F-LE.B.5 is adjacent to the separate Grade 8 interpretation task. |
| F-IF.A.1 ↔ `8.F.A.1-recognize-single-output-rule` | Partial overlap | Grade 8 classifies numeric correspondences. F-IF.A.1 applies the same criterion to assignments between arbitrary sets and waits for P2. |
| A-REI.C.6 ↔ `8.EE.C.8b`, S-IC.B.4 ↔ `7.SP.A.2` | Same complete competency | Active definitions with declared equivalences (C3) |
| S-ID.B.6 ↔ `8.SP.A.1`–`A.3` | Live Grade 8 tasks | C3. Only the affine solve permutation is identical to a Grade 8 permutation. `8.SP.A.2` is contained in the family-choice definition. |
| G-CO.A.2 ↔ N-VM.C.11, C.12 | Adjacent | Distinct. Both are consumers of P2. |
| `A-CED.A.2-model-quantity-relationship` ↔ F-BF.A.1a, F-LE.A.2 | Overlapping permutations | Distinct definitions. The explicit affine permutation equals `8.F.B.4-construct-linear-model`. A-CED and F-BF share the quadratic equation task from O15 and the exponential equation task from O4. F-LE also shares the exponential task. |
| `A-CED.A.2-graph-quantity-relationship` ↔ F-IF.C.7 | Adjacent | Distinct. In `algebra-relation-scaled-graph` the learner assigns axes and scales. `symbolic-function-graphing` marks function features. |

## Ontology Proposals

The original plans held 14 ontology packages. Eight of them belong to three themes that span
categories. File each theme as one proposal so the ontology decides it once. Twelve packages
remain in the domain plans.

| ID | Proposal | Packages and consumers | Change from the original plans |
|---|---|---|---|
| P1 | Modeling stages as one family next to `Area.AlgebraicModeling` | `descriptive-model-quantities` (N-Q.A.2), `geometric-idealization` (G-MG.A.1), `constrained-geometric-design` (G-MG.A.3), `probability-based-decisions` (S-MD.B.7) | Three categories proposed five domain-specific Areas. The joint proposal asks whether the stages are domain-specific or shared. Dispositions are unchanged. |
| P2 | Functions between arbitrary sets | `set-function-correspondence` (F-IF.A.1), consumed by `G-CO.A.2-describe-point-function` and N-VM.C.11, C.12 | The package covers the full F-IF.A.1 classification competency, including its numeric cases already covered by Grade 8. |
| P3 | `Scope.MultipleVariables` | `multivariable-constraint-cardinality` | No plan lists the package any more, because A-CED.A.2 no longer waits for it. If adopted, it applies to every two-variable target: A-CED.A.2, A.3, A-REI.C.5–C.7, D.10, D.12 and G-GPE.A.1–A.3. |
| P4 | Reference value of a quantitative display | `quantitative-display-calibration` (N-Q.A.1), proposing `Area.DisplayReferenceValue` | Narrowed to the choice and effect of the origin. The two scale competencies are implementation TODOs with `Scope.StepMagnitude`, as `3.MD.B.3` uses it. |
| P5 | Construction results | `euclidean-bisection-constructions` (G-CO.D.12), `inscribed-regular-polygon-construction` (G-CO.D.13), `regular-polygon-geometry` (G-CO.A.3) | `Area.PerpendicularBisectorConstruction` is dropped (C4). |
| P6 | Single-category packages | `mixed-linear-quadratic-systems` (A-REI.C.7), `plane-metric-preservation` (G-CO.A.2), `game-of-chance-payoffs` (S-MD.B.5a) | S-IC.B.3 can proceed with existing labels. The narrower proposal places `Area.SampleSurvey` under `Area.StudyDesign` for tasks that ask learners to recognize a sample survey. G-CO.A.2 pairs the proposed `Area.EuclideanIsometry` with `Scope.TwoDimensional`. [Sample survey proposal #105](https://github.com/christian-bick/edugraph-ontology/issues/105) · [Isometry proposal #104](https://github.com/christian-bick/edugraph-ontology/issues/104) |

The review found no ontology gap for the growth factor of F-LE.B.5: `Area.PowerBase` names
the base of the exponential term and `Area.Coefficient` the initial amount.

A descriptor for the output of a function at input zero is a candidate proposal. F-IF labels
the y-intercept only in its affine profile, with `Area.ConstantTerm`, and asks the question in
its plan.

## Suggested Order

Owners land before consumers. Step 0 runs first because an ontology release has the longest
lead time.

| Step | Plans | Reason | Rows that wait for a later step |
|---:|---|---|---|
| 0 | Decisions and ontology | Approve C1–C6. File P1–P5. | — |
| 1 | N-RN, N-Q | Small and independent. N-RN supplies the rational-exponent rewriting that A-SSE.B.3c builds on. | The origin entries of N-Q.A.1 wait for P4, and N-Q.A.2 waits for P1. |
| 2 | A-SSE, A-APR | Expression owners O2 and O3 | A-SSE.B.3a/b wait for O1 in step 3. A-SSE.B.4 waits for O8, and the A-APR.B.3 sketch for the graphing view, in step 4. |
| 3 | A-REI, A-CED | Owners O1 and O15. Linear equations, systems and models reuse Grade 6–8 modules (C3). | The exponential cases of A-CED.A.1 and A.2 wait for O4 in step 5. A-REI.C.8 and C.9 wait for O9 in step 6. The circle instances of A-REI.C.7 and D.10 wait for O12 in step 9. |
| 4 | F-IF, F-BF | `function-graphs` consumes O1–O3. F-BF.A.1a uses O15 from step 3 for its quadratic and rational equation and calculation-steps tasks. Owners O5, O7, O8 and O16. | The exponential explicit rule of F-BF.A.1a waits for O4 in step 5. The trigonometric graph of F-IF.C.7e waits for O6 in step 10. |
| 5 | F-LE | Owner O4, built on the Grade 8 affine modules | — |
| 6 | N-CN, N-VM | N-CN consumes O1. N-VM owns O9 and releases the matrix rows of A-REI. | — |
| 7 | G-CO | Largest use of C1 and C4. Owns the transformation payload. | D.12 bisections and D.13 wait for P5. |
| 8 | G-SRT, G-C | Owner O10. Arc and sector measures. | — |
| 9 | G-GPE, G-GMD, G-MG | Owners O11 and O12 | G-MG.A.1 and A.3 wait for P1. |
| 10 | F-TF | Consumes O7 and O10. Owner O6. | — |
| 11 | S-ID, S-CP | S-ID fits the function families of O4 and owns O13 and O14. Both build on Grade 6–8 targets. | — |
| 12 | S-IC, S-MD | Study design and decisions | S-MD.B.5a waits for P6 and S-MD.B.7 for P1. |

## Changes After Review

The review comments on the five PRs give the evidence for each change. The domain plans hold
the details.

### Algebra

- A-REI.C.6 is active: two definitions on live `planar-linear-systems`, equivalent to the
  `8.EE.C.8b` targets. `＋ finite-linear-systems` and its two views are dropped. An open
  question asks whether larger systems are required.
- A-CED.A.2 moves from two ontology TODOs to two implementation TODOs with current labels (P3).
- A-REI.A.1 expands live `single-variable-affine-equations` instead of adding
  `＋ equation-derivations`.
- A-APR.A.1 and D.7 tell the operations apart with the operation Areas of `7.EE.A.1`, with an
  open question.
- A-CED.A.1 uses live `algebra-equations` for the affine case, and sibling leaf views instead
  of expanding live leaf views.
- The quadratic payload has one owner (O1). A-SSE.B.3c and A-REI.B.4b declare their
  equivalences with F-IF.C.8b and N-CN.C.7.

### Functions

- F-LE.A.2 reuses the Grade 8 target for writing a linear model from a described relationship.
  Writing the rule from observations is an implementation TODO with partial Grade 8 coverage.
  F-BF.A.1a shares the contextual affine model as one variant of its explicit-rule target. The F-IF.A.1 classification
  target covers arbitrary sets and waits for P2.
- F-LE.B.5 no longer uses `Area.Parameter`. Affine models use `Area.AverageRateOfChange` and
  `Area.ConstantTerm`. Exponential models use `Area.Coefficient` and `Area.PowerBase`. The
  review comment had assumed that a growth-factor descriptor was missing.
- x-intercepts use `Area.FunctionZeros` instead of `Area.IntersectionRelation`. The label for
  a y-intercept is an open question.
- `function-graphs` keeps graphing and feature reading. Equivalent-form algebra, sinusoids,
  restricted branches and special triangles go to their owners (O1–O3, O6, O7, O10).
- Sequence, identity and calculator views are merged (C5, C6).

### Geometry

- Constructions share one contract (C4). The perpendicular-bisector construction moves from
  the ontology TODOs to the implementation TODOs.
- Every *prove* row carries the proof profile (C1). One view `euclidean-theorem-proof`
  replaces six proof views. G-SRT.A.3 also uses it to establish AA by a written direct
  proof explaining why the aligned angle rays fix the third vertex.
- G-GMD.B.4 keeps the `7.G.A.3` labels on △ `solid-section-description`. G-MG.A.2 expands
  `unit-dimension-relations`. G-CO.A.1 expands `geometry-primitives`.

### Number and Quantity

- N-CN.C.8 and the N-CN.C.9 theorem-statement task share `complex-polynomial-identity-relations` with separate prompts for rewriting an identity and stating the theorem. The N-CN.C.9 quadratic proof uses `quadratic-equations` (O1). N-CN.C.7 shares its complex-root solution target with A-REI.B.4b.
- N-VM has one entrywise and one product producer with shape profiles, and 25 proposed views.
  The three vector constructions share a drawing view. The scalar-multiple tasks share a
  generator and have separate views for components, magnitude and direction.
- The display scale of N-Q.A.1 is expressible with `Scope.StepMagnitude`. The origin stays an
  ontology TODO (P4).
- The N-RN.B.3 proofs carry proof-method Scopes (C1).

### Statistics and Probability

- S-ID.B.6 and C.8 expand live `bivariate-measurements` instead of adding two generators. The
  family-choice definition no longer bundles three Grade 8 competencies.
- `S-IC.B.4-estimate-survey-parameter` is active and equivalent to
  `7.SP.A.2-infer-population-characteristic`. S-IC.A.1 drops the stratified variant.
- Both S-IC.B.3 targets are implementation TODOs. Recognition asks which design features
  apply to each study. A sample survey may also be observational. The explanation asks
  whether randomization governed selection, treatment assignment, both or neither, and what
  conclusions the design supports. Collection methods remain context.
- One generator `study-design-cases` serves S-ID.C.9, S-IC.B.3 and B.6 (O14).

### Review points not applied

- The A-CED.A.2 graph uses a sibling leaf `＋ algebra-relation-scaled-graph`. The live
  `algebra-covariation-table-graph` keeps its Grade 6 contract.
- N-RN.A.1 and N-CN.B.4 (*explain*) and F-TF.A.4 take no
  proof-method Scope.
- S-CP views with the same Abilities on different payloads stay separate.

## Open Decisions

1. Should formal proofs carry `Scope.DirectProof` with `Ability.DeductiveReasoning` and `Ability.TextualArticulation` (C1)?
2. Should a construction be labelled with the theorem it applies (C4), which makes the perpendicular-bisector construction implementable now?
3. Should the modeling descriptors be proposed to the ontology as one family (P1)?
4. Should `Scope.MultipleVariables` be proposed at all, now that no competency waits for it (P3)?
5. **Decided.** Give each leaf targets for its distinct learner tasks. Declare an equivalence when two complete targets coincide. Record partial Grade 8 coverage within the broader target (C3).
6. Should this branch replace PRs #20–#24?

Each domain plan lists its remaining open questions.
