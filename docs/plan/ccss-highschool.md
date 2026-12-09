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

Passes 1 and 2 are complete. The domain plans used commit `9e622378` and `edugraph-ts@0.39.0`
as their planning baseline. The [Pass 2 results](#pass-2-results) compare the authored targets
against the production matcher on that pin. The [preview integration](#preview-integration) records
how the released descriptors change those results.

[PR #25](https://github.com/christian-bick/edugraph-dataset/pull/25) is the consolidated review
and merge PR. Close the five category PRs as superseded after it merges.

## Domain Plans

The plans cover all 179 high school leaves. The counts are the definitions or entries of each
plan's Disposition Summary. A cross-category equivalence is declared in both plans, so the
total counts the two cross-category pairs twice.

| Step | Domain plan | Leaves | Active definitions | Implementation TODOs | Ontology TODOs | Equivalences |
|---:|---|---:|---:|---:|---:|---:|
| 1 | [N-RN · The Real Number System](ccss-highschool-n-rn.md) | 3 | 0 | 6 | 0 | 0 |
| 1 | [N-Q · Quantities](ccss-highschool-n-q.md) | 3 | 0 | 9 | 0 | 0 |
| 2 | [A-SSE · Seeing Structure in Expressions](ccss-highschool-a-sse.md) | 7 | 0 | 8 | 0 | 1 |
| 2 | [A-APR · Arithmetic with Polynomials and Rational Expressions](ccss-highschool-a-apr.md) | 7 | 0 | 19 | 0 | 0 |
| 3 | [A-REI · Reasoning with Equations and Inequalities](ccss-highschool-a-rei.md) | 13 | 3 | 23 | 0 | 4 |
| 3 | [A-CED · Creating Equations](ccss-highschool-a-ced.md) | 4 | 0 | 7 | 0 | 0 |
| 4 | [F-IF · Interpreting Functions](ccss-highschool-f-if.md) | 14 | 0 | 25 | 0 | 1 |
| 4 | [F-BF · Building Functions](ccss-highschool-f-bf.md) | 10 | 0 | 20 | 0 | 0 |
| 5 | [F-LE · Linear, Quadratic, and Exponential Models](ccss-highschool-f-le.md) | 7 | 1 | 11 | 0 | 1 |
| 6 | [N-CN · The Complex Number System](ccss-highschool-n-cn.md) | 9 | 0 | 25 | 0 | 1 |
| 6 | [N-VM · Vector and Matrix Quantities](ccss-highschool-n-vm.md) | 15 | 0 | 34 | 0 | 0 |
| 7 | [G-CO · Congruence](ccss-highschool-g-co.md) | 13 | 1 | 39 | 0 | 1 |
| 8 | [G-SRT · Similarity, Right Triangles, and Trigonometry](ccss-highschool-g-srt.md) | 12 | 0 | 20 | 0 | 0 |
| 8 | [G-C · Circles](ccss-highschool-g-c.md) | 5 | 0 | 13 | 0 | 0 |
| 9 | [G-GPE · Expressing Geometric Properties with Equations](ccss-highschool-g-gpe.md) | 7 | 0 | 11 | 0 | 0 |
| 9 | [G-GMD · Geometric Measurement and Dimension](ccss-highschool-g-gmd.md) | 4 | 4 | 8 | 0 | 1 |
| 9 | [G-MG · Modeling with Geometry](ccss-highschool-g-mg.md) | 3 | 0 | 4 | 0 | 0 |
| 10 | [F-TF · Trigonometric Functions](ccss-highschool-f-tf.md) | 9 | 0 | 15 | 0 | 0 |
| 11 | [S-ID · Interpreting Categorical and Quantitative Data](ccss-highschool-s-id.md) | 11 | 4 | 14 | 0 | 3 |
| 11 | [S-CP · Conditional Probability and the Rules of Probability](ccss-highschool-s-cp.md) | 9 | 2 | 14 | 0 | 1 |
| 12 | [S-IC · Making Inferences and Justifying Conclusions](ccss-highschool-s-ic.md) | 6 | 1 | 8 | 0 | 1 |
| 12 | [S-MD · Using Probability to Make Decisions](ccss-highschool-s-md.md) | 8 | 0 | 12 | 0 | 0 |
| | **Total** | **179** | **16** | **345** | **0** | **15** |

The preview resolves all 25 former ontology entries across 13 packages. The implementation
rows now propose 81 new generators and 217 new views. At the original Pass 2 baseline
they proposed 77 and 205. The five original branches had 11 active definitions, 322
implementation TODOs, 22 ontology entries in 14 packages, and six equivalence declarations.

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

When the task requires a complete proof, use the Areas of the claim, `Ability.DeductiveReasoning`
and a descendant of `Scope.ProofMethod`. Add `Ability.TextualArticulation` only when the learner
must explain the reasoning in natural language. A chain of symbolic equalities can establish an
identity without a prose response.

Use the method specified by the task or inferable from its argument. Use `Scope.DirectProof`
when no other method is evident. The auxiliary-parallel argument for a triangle's angle sum
is direct. The mixed rational–irrational cases of N-RN.B.3 use `Scope.ProofByContradiction`
even though the source says *explain*. Refuting a universal claim with one witness uses
`Scope.DisproofByCounterexample`, as in N-VM.C.9. The Grade 8 informal angle argument and
the informal volume arguments of G-GMD.A.1 use the Abilities their responses require.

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

Give each standard leaf targets for its distinct learner tasks. Compare each complete authored
target with the live Grade 6–8 definitions and the other high school plans.

1. Where the complete competency is identical, the plan proposes an active target with the
   same builder and declares the equivalence (`TSPEC-8`).
2. Where high school extends a live task, the shared part keeps the live labels, generator
   and views. Permutations that render the same task then carry one label set.
3. No row gives a live artifact a second, different label set.

When a Grade 8 task covers part of a broader competency, the plan records the overlap
in the matching review. F-BF.A.1a uses one target for writing an explicit rule from a
context. Its affine case shares the Grade 8 labels and pair. Quadratic, exponential and
rational rules are variants of the same target. A recurrence needs an initial condition and update
rule. An ordered calculation asks for a procedure. Each has a separate target.

F-IF.A.1 keeps classification of assignments between sets as one implementation TODO using
`Area.FunctionCorrespondence`. The single-output criterion applies equally to numeric and
nonnumeric assignments. Grade 8 covers its numeric cases.

### C4. Constructions

The `euclidean-construction-drawing` view requires `Ability.ProcedureExecution` and
`Ability.VisualArticulation`, following `7.G.A.2-draw-constrained-figures`. The construction
method is an Area. The tools and materials the learner uses are reusable Scopes.

- Physical straightedge-and-compass work pairs `Area.StraightedgeAndCompassConstruction`
  with `Scope.Straightedge` and `Scope.Compass`.
- Exact straightedge-and-compass operations in software use the same Area with `Scope.DigitalGeometryTool`.
- Folding a supplied sheet to align features or form a crease uses `Area.FoldingConstruction`
  and `Scope.FoldingPaper`. A printed drawing alone supplies no folding evidence. [Folding paper #109](https://github.com/christian-bick/edugraph-ontology/issues/109)

The result is labelled with the most specific eligible descriptor of the constructed
configuration. A theorem label is truthful where the construction applies that theorem and
the artifact shows its configuration. `Area.TriangleCircumcenterTheorem` is defined as the
concurrency of the perpendicular bisectors at the circumcircle's center, which is what the
circumcircle construction produces.

- G-C.A.3 and A.4 keep their theorem labels and adopt the method dimension and the shared
  Ability contract. They use only the straightedge-and-compass methods, because folding cannot
  draw the circle.
- The perpendicular-bisector construction of G-CO.D.12 becomes an implementation TODO with
  `Area.PerpendicularBisectorTheorem`, `Area.PerpendicularityRelation` and `Area.LineSegment`.
- Segment and angle bisection use `Area.SegmentBisection` and `Area.AngleBisection`.
  G-CO.D.13 uses `Area.InscribedRegularPolygonConstruction` with the requested polygon.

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
| O1 | Quadratic in one variable with standard, factored and completed-square form, discriminant, real or complex roots | `＋ quadratic-equations` (A-REI.B.4) | A-SSE.B.3a/b, N-CN.C.7 and the quadratic case of N-CN.C.9 reuse this owner. `contextual-quadratic-forms` reuses its exact quadratic specialization and supplies units and an admissible domain for F-IF.C.8a. A-CED.A.1 uses a contextual area equation with a positive admissible solution. |
| O2 | Factored polynomial of higher degree with zeros and end behavior | `＋ polynomial-forms` (A-APR.B.3) | F-IF.C.7c graphs from this producer. `function-graphs` gets no second factored-polynomial payload. The owner also supplies polynomials without a usable factorization for the end-behavior variant. |
| O3 | Exponential expression in equivalent forms | `＋ exponential-function-forms` (A-SSE.B.3c) | F-IF.C.8b (was △ `function-graphs`). One view `exponential-form-interpretation`, owned by A-SSE. |
| O4 | Linear and exponential growth laws, situations and parameters | `＋ growth-model-laws` (F-LE), with live `signed-affine-quantity` for affine models | F-LE.A.1, A.2 and B.5. The described exponential rules in F-BF.A.1a and A-CED.A.2 use `growth-model-laws` with the O15 equation view. A-CED.A.1 also uses its exponential contexts. Affine model construction reuses the Grade 8 pair (C3). |
| O5 | Function graphs and their features | △ `function-graphs` (F-IF) | The shared owner supplies lookup, contextual domain and parity. `contextual-function-graphs`, `function-interval-rate-relations` and `symbolic-function-feature-graphs` supply the additional contextual, rate and symbolic graph tasks. Equivalent-form algebra uses O1–O3. |
| O6 | Sinusoid with amplitude, period and midline | `＋ sinusoidal-model-relations` (F-TF.B.5) | F-IF.C.7e trigonometric graph |
| O7 | Function with a restricted invertible branch | `＋ invertible-function-relations` (F-BF.B.4) | F-TF.B.6 as a trigonometric profile (was `＋ trigonometric-branch-relations`) |
| O8 | Indexed sequences, arithmetic and geometric, recursive and explicit | `＋ indexed-sequences` (F-BF.A.2) | F-IF.A.3, F-BF.A.1a, F-LE.A.2. A-SSE.B.4 uses a partial-sum profile (was `＋ finite-geometric-sums`). |
| O9 | Matrices: entrywise pair, row–column product, square matrix with determinant and inverse | `＋ matrix-entrywise-pair`, `＋ matrix-product-pair`, `＋ square-matrix-invertibility` (N-VM.C) | `coordinate-vector-pair` and `matrix-vector-map` become shape profiles, and their views are shared the same way. `square-matrix-invertibility` carries the explicit inverse, so `A-REI.C.9-find-matrix-inverse` uses it. `＋ matrix-linear-systems` keeps system encoding and solving (A-REI.C.8, C.9). |
| O10 | Right triangle with side ratios | `＋ right-triangle-ratio-relations` (G-SRT.C) | F-TF.A.3 special angles as a profile (was `＋ special-right-triangle-relations`) |
| O11 | Coordinate segments and polygons | live `pythagorean-coordinate-distance` family, `＋ directed-segment-ratios`, `＋ coordinate-polygon-measures` (G-GPE.B) | The polygon producer reuses exact boundary geometry and includes rotated rectangles. N-CN.B.6 keeps `＋ complex-plane-segments` for the complex representation, with one view for distance and midpoint (C5). |
| O12 | Circle and conic equations | `＋ coordinate-conic-relations` (G-GPE.A) | The circle instances of A-REI.D.10 and the line–circle example of A-REI.C.7 reuse its equation type. |
| O13 | Bivariate observations with a fitted model | △ `bivariate-measurements` (S-ID) | Shared by S-ID.B.6a, B.6c and C.8. The live `bivariate-residual-assessment` already supplies both observed and fitted responses for the separate S-ID.B.6b construction and interpretation view. Function-family labels follow O4. |
| O14 | Study narratives: design, randomization and reported evidence | `＋ study-design-cases` (S-ID.C.9) | S-IC.B.3 and B.6 (was `＋ association-causation-studies`, `＋ study-design-cases`, `＋ statistical-report-evidence` as three generators) |
| O15 | Quadratic and rational rules for a dependent quantity in a described situation | ＋ `quadratic-rational-contexts` (A-CED.A.2). Both high school views use its named quantities, admissible inputs, explicit rule and checked example. | ＋ `contextual-quantity-equation` asks for the equation. ＋ `context-function-calculation-steps` asks for an ordered procedure. F-BF.A.1a uses both families in both views. A-CED.A.2 shares the quadratic equation task. A rational rule retains its original domain and an input-dependent denominator. Affine steps use `algebra-covariation`, and affine explicit rules use the Grade 8 pair (C3). The explicit equation view also accepts O4 exponential contexts. `contextual-joint-quantity-equation` uses the two- or three-variable implicit relations from `contextual-constraint-models`. |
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
| A-REI.B.3 ↔ `8.EE.C.7b`, A-REI.C.6 ↔ `8.EE.C.8b`, S-IC.B.4 ↔ `7.SP.A.2` | Same complete competencies | Active definitions with declared equivalences (C3). A-REI.B.3 shares the given-rational-coefficient equation task. A-REI.C.6 shares the exact and graphical solution tasks for two equations in two unknowns. |
| S-ID.B.6 ↔ `8.SP.A.1`–`A.3` | Live Grade 8 tasks | C3. Only the affine solve permutation is identical to a Grade 8 permutation. `8.SP.A.2` is contained in the family-choice definition. |
| G-CO.A.2 ↔ N-VM.C.11, C.12 | Adjacent | The matrix tasks ask how a matrix acts on a vector or the plane. Revisit P2 when the task elicits the input–output correspondence. |
| `A-CED.A.2-model-quantity-relationship` ↔ F-BF.A.1a, F-LE.A.2 | Overlapping permutations | Distinct definitions. The explicit affine permutation equals `8.F.B.4-construct-linear-model`. A-CED and F-BF share the quadratic equation task from O15 and the exponential equation task from O4. F-LE also shares the exponential task. |
| `A-CED.A.2-graph-quantity-relationship` ↔ F-IF.C.7 | Adjacent | Distinct. In `algebra-relation-scaled-graph` the learner assigns axes and scales. `symbolic-function-graphing` marks function features. |

## Ontology Proposals

The twelve linked issues are closed. The preview supplies the following mappings for the
13 original ontology packages and the refinements to existing targets.

| ID | Consumers | Released descriptors and task evidence |
|---|---|---|
| P1 | N-Q.A.2, G-MG.A.1, G-MG.A.3, S-MD.B.7 | Defining a measurable quantity and choosing a geometric idealization use `Area.OperationalQuantityDefinition` and `Area.GeometricIdealization`, respectively. Both require specification and an evaluation of relevance. A feasible design must satisfy its constraints. An optimum also requires `Area.ConstrainedOptimization` and an argument over all admissible alternatives. A decision under uncertainty uses `Area.ProbabilisticDecisionAnalysis` and evaluates strategies against a stated criterion. [Five-task mapping #100](https://github.com/christian-bick/edugraph-ontology/issues/100) |
| P2 | F-IF.A.1, G-CO.A.2, N-VM.C.11–12 | `Area.FunctionCorrespondence` applies when the learner uses a mapping between sets. Checking that each member of a declared domain receives exactly one output also covers nonnumeric sets. Matrix and transformation tasks claim it when the question elicits the mapping. [Functions between sets #106](https://github.com/christian-bick/edugraph-ontology/issues/106) |
| P3 | Algebra and Geometry | Count the variables the question designates as inputs or unknowns. Use `Scope.TwoVariables` or `Scope.ThreeVariables` for the corresponding exact count. `Scope.MultipleVariables` expresses a general count of at least two. A fixed parameter or a quantity designated solely as an output adds nothing to that count. [Variable cardinality #101](https://github.com/christian-bick/edugraph-ontology/issues/101) |
| P4 | N-Q.A.1 | Choosing and interpreting an axis reference use `Area.DisplayReferenceValue`. The two increment tasks use `Scope.StepMagnitude`. [Display calibration #107](https://github.com/christian-bick/edugraph-ontology/issues/107) |
| P5 | G-CO.A.3, D.12–13 | `Area.RegularPolygon`, `Area.SegmentBisection`, `Area.AngleBisection` and `Area.InscribedRegularPolygonConstruction` describe the relevant objects and constructions. `Scope.FoldingPaper` identifies the supplied folding medium. [Construction results #108](https://github.com/christian-bick/edugraph-ontology/issues/108) · [Folding paper #109](https://github.com/christian-bick/edugraph-ontology/issues/109) |
| P6 | A-REI.C.7, G-CO.A.2, S-MD.B.5a | A mixed system has one affine and one quadratic equation in the same two unknowns. The degree of each equation is the degree of its residual after collecting terms. For example, a line and a circle have degrees one and two, respectively. Plane distance preservation uses `Area.EuclideanIsometry` with `Scope.TwoDimensional`. A stated game-payoff schedule uses `Scope.GameOfChancePayoff`. [Mixed systems #110](https://github.com/christian-bick/edugraph-ontology/issues/110) · [Isometries #104](https://github.com/christian-bick/edugraph-ontology/issues/104) · [Payoffs #111](https://github.com/christian-bick/edugraph-ontology/issues/111) |
| P7 | A-APR.A.1, D.7 | The four `Area.AlgebraicExpression…` operations give seven targets covering addition, subtraction and multiplication for polynomials and the same three plus division for rational expressions. The two closure tasks retain `Area.OperationClosure`. [Algebraic-expression operations #102](https://github.com/christian-bick/edugraph-ontology/issues/102) |

`Area.FunctionValueAtZero` applies when the learner identifies or interprets the value at input
zero from a graph, table or formula, or explains its absence when zero is outside the domain. In S-IC.B.3, `Area.SampleSurvey`
identifies a study design. Collection methods remain context. [Function value at zero #103](https://github.com/christian-bick/edugraph-ontology/issues/103) · [Sample survey #105](https://github.com/christian-bick/edugraph-ontology/issues/105)

## Suggested Order

This order puts shared generators before their consumers where possible. The final column
identifies the cross-domain dependencies for implementing the target specs.

| Step | Plans | Reason | Rows that wait for a later step |
|---:|---|---|---|
| 0 | Ontology follow-up | All twelve proposals are resolved in the pinned preview. | — |
| 1 | N-RN, N-Q | Small and independent. N-RN supplies the rational-exponent rewriting that A-SSE.B.3c builds on. | — |
| 2 | A-SSE, A-APR | Expression owners O2 and O3 | A-SSE.B.3a/b wait for O1 in step 3. A-SSE.B.4 waits for O8, and the A-APR.B.3 sketch for the graphing view, in step 4. |
| 3 | A-REI, A-CED | Owners O1 and O15. Linear equations, systems and models reuse Grade 6–8 modules (C3). | The exponential cases of A-CED.A.1 and A.2 wait for O4 in step 5. A-REI.C.8 and C.9 wait for O9 in step 6. The circle cases of A-REI.C.7 and D.10 reuse O12 in step 9. |
| 4 | F-IF, F-BF | F-IF graphing consumes O2, and its equivalent-form views consume O1 and O3. F-BF.A.1a uses O15 from step 3 for its quadratic and rational equation and calculation-steps tasks. Owners O5, O7, O8 and O16. | The exponential explicit rule of F-BF.A.1a waits for O4 in step 5. The trigonometric graph of F-IF.C.7e waits for O6 in step 10. |
| 5 | F-LE | Owner O4, built on the Grade 8 affine modules | — |
| 6 | N-CN, N-VM | N-CN consumes O1. N-VM owns O9 and releases the matrix rows of A-REI. | — |
| 7 | G-CO | Largest use of C1 and C4. Owns the transformation payload. | — |
| 8 | G-SRT, G-C | Owner O10. Arc and sector measures. | — |
| 9 | G-GPE, G-GMD, G-MG | Owners O11 and O12 | — |
| 10 | F-TF | Consumes O7 and O10. Owner O6. | — |
| 11 | S-ID, S-CP | S-ID fits the function families of O4 and owns O13 and O14. Both build on Grade 6–8 targets. | — |
| 12 | S-IC, S-MD | Study design and decisions | — |

## Changes After Review

The review comments on the five PRs give the evidence for each change. The domain plans hold
the details.

### Algebra

- A-REI.B.3 has separate targets for solving equations with given rational coefficients,
  solving equations with letter coefficients, and solving inequalities. The first is active
  through its Grade 8 equivalence.
- A-REI.C.6 uses two active targets on `planar-linear-systems` for two equations in two
  unknowns. Learners solve exactly by substitution or elimination, or estimate from a graph.
- A-CED.A.2 keeps the explicit affine case in its broader equation target and records the
  partial Grade 8 overlap. Its graphing target includes `Scope.StepMagnitude` for the
  increment the learner chooses on each axis.
- A-REI.A.1 expands live `single-variable-affine-equations` instead of adding
  `＋ equation-derivations`.
- A-APR.A.1 and D.7 use the four released algebraic-expression operation Areas across seven learner tasks (P7).
- A-CED.A.1 uses live `algebra-equations` for the affine case, and sibling leaf views instead
  of expanding live leaf views.
- The quadratic payload has one owner (O1). A-SSE.B.3c and A-REI.B.4b declare their
  equivalences with F-IF.C.8b and N-CN.C.7.

### Functions

- F-LE.A.2 reuses the Grade 8 target for writing a linear model from a described relationship.
  Writing the rule from observations is an implementation TODO with partial Grade 8 coverage.
  F-BF.A.1a shares the contextual affine model as one variant of its explicit-rule target. The F-IF.A.1 classification
  target covers arbitrary sets using the correspondence descriptor from P2.
- F-LE.B.5 no longer uses `Area.Parameter`. Affine models use `Area.AverageRateOfChange` and
  `Area.ConstantTerm`. Exponential models use `Area.Coefficient` and `Area.PowerBase`. The
  review comment had assumed that a growth-factor descriptor was missing.
- F-IF uses `Area.FunctionZeros` for x-intercepts and uses `Area.FunctionValueAtZero` for the value at input zero.
- `function-graphs` keeps graphing and feature reading. Equivalent-form algebra, sinusoids,
  restricted branches and special triangles go to their owners (O1–O3, O6, O7, O10).
- Sequence, identity and calculator views are merged (C5, C6).

### Geometry

- Constructions share one contract (C4). The perpendicular-bisector construction moves from
  the ontology TODOs to the implementation TODOs.
- G-SRT.A.3 uses `euclidean-theorem-proof` for a written direct proof of AA that explains why
  the aligned angle rays fix the third vertex. G-GPE.B.4 uses direct proof for the supplied
  points. A counterexample belongs to a prompt asking the learner to refute a general claim.
- G-GMD.A.3 uses dedicated diagram and story views for pyramid-volume inversion. G-GMD.B.4
  keeps its seven section variants in one target, with partial Grade 7 coverage.
- G-MG.A.2 uses `spatial-density-relations` for two linked operations with area or volume. G-CO.A.1 keeps its five definitions in
  `geometry-primitives`. Its Grade 4 consumers still require only the selected primitive.

### Number and Quantity

- N-CN.C.8 and the N-CN.C.9 theorem-statement task share `complex-polynomial-identity-relations` with separate prompts for rewriting an identity and stating the theorem. The N-CN.C.9 quadratic proof uses `quadratic-equations` (O1). N-CN.C.7 shares its complex-root solution target with A-REI.B.4b.
- N-VM has one entrywise and one product producer with shape profiles, and 25 proposed views.
  The three vector constructions share a drawing view. The scalar-multiple tasks share a
  generator and have separate views for components, magnitude and direction.
- Choosing a display scale in N-Q.A.1 requires learners to deduce a tick increment from
  constraints using `Ability.LogicalInference`. Interpreting a supplied scale is a separate
  task. Choosing and interpreting the origin are separate reference-value tasks (P4).
- The two N-RN.B.3 mixed-operand proofs use contradiction (C1).

### Statistics and Probability

- S-ID.B.6 gives the scatter-plot context. Its five high school targets belong to 6a–6c.
  The affine fitted-function solve overlaps Grade 8 within the broader target. The family
  choice, model fit and residual assessment have separate learner responses.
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

## Pass 2 results

At the stable 0.39.0 baseline the [22 high school spec modules](../../src/spec/ccss/) cover all 179 standard leaves.
They contain 16 active definitions (38 label permutations), 320 implementation definitions
(590 permutations in 141 packages), and 25 ontology TODOs in 13 packages. Every leaf has
a disposition. All 13 distinct equivalences have identical complete permutation sets. Their
learner actions, mathematical domains and required responses were checked against the standards.
Two declarations join implementation TODOs (exponential rewriting and complex quadratic roots).
The active-target validator reports their endpoints as unknown until activation. Both pairs
were verified against the combined active and TODO definitions.
The [proposal table](#ontology-proposals) links all twelve issues for the packages and refinements.

The 38 active permutations match 39 generator/view combinations before deduplication. Every
one already has a Grade 6–8 representative. Compared with the pre-authoring baseline, the
production matcher preserves every existing pair and generation plan. It reports 14 additional
matches, all on implementation TODOs. Each row below counts matches between a target permutation
and a generator/view pair.

| Target | Matches | Evidence available today |
|---|---:|---|
| A-CED.A.2 and F-BF.A.1a | 2 | Each can reuse the Grade 8 signed-affine rule task. Their other relation families remain open. |
| F-IF.C.9 | 6 | The Grade 8 comparison task covers six pairs of input representations for affine functions. |
| G-GMD.B.4 | 4 | The existing sections of rectangular prisms and rectangular pyramids match both the specific and the corresponding general solid labels. Other solids and cuts need new examples. |
| N-Q.A.1 | 1 | The bar chart asks for a category count. The planned view asks what an interval means and how to read a marked position. |
| S-ID.B.6a | 1 | The affine prediction task accepts the fitted rule. The high school target also requires an exponential case. |

The distinctness report flags 44 comparisons involving high school definitions. All 13
identical pairs have declarations. The 12 containments, six overlaps and 13 one-label
adjacencies preserve differences in the learner's task or its domain.

Two implementation questions can be tested once their proposed modules exist. For A-CED.A.2,
the planned constraint producer needs one implicit relation among two or three quantities.
The graph producers need named quantities, units, admissible inputs and sufficient data for
a learner to choose a scale and plot a continuous locus or discrete points. For A-REI.B.4b,
the planned solving view can share inspection with the other methods if it elicits a method
choice, its justification and all roots in each profile. The current catalog supplies neither
high school task.

## Preview integration

The [integration preview](https://github.com/christian-bick/edugraph-ontology/releases/tag/preview-0.39.0-pre.12.92424e8bb9f8)
resolves all 25 competencies that awaited ontology decisions. They now have implementation
targets with named generators, views and required learner evidence. The 22 domain modules
cover all 179 leaves with 16 active definitions (38 permutations) and 345 implementation
definitions (642 permutations in 151 packages).

The mapping for G-MG.A.3 uses the released `Ability.DeductiveReasoning` for establishing
that a feasible design attains a global optimum. S-MD.B.7 uses `Ability.Evaluation` for
judging a strategy, `Ability.ProcedureExecution` when the learner computes its probability
or expected payoff, and `Area.NumericOrder` when the learner ranks outcomes. These are
the released terms for the actions described as justification, calculation and comparison
in the [five-task issue comment](https://github.com/christian-bick/edugraph-ontology/issues/100#issuecomment-7532868762).
For A-REI.C.7, `Area.SystemOfEquations`, `Area.AffineExpressionDependence`,
`Area.QuadraticExpressionDependence` and `Scope.TwoVariables` identify the two
residuals and their shared unknowns. Algebraic solving and graphical solving have
separate targets. [Mixed-system issue comment](https://github.com/christian-bick/edugraph-ontology/issues/110#issuecomment-7529379311)

All 1,924 normalized active permutations retain their production pairs and generation plans.
The same 14 partially supported TODO permutations match the same pairs. The 13 high school
equivalences retain identical full permutation sets. The only new one-label adjacency compares
calculating an expected value with calculating it from a game's stated payoff schedule.
The 25 newly expressible competencies still require implementation before they can supply exercises.

## Implementation progress

The feature branch starts from `de275f55`, the preview-integration commit on `main`.
The original disposition counts above record the approved target backlog. The implemented
high school definitions are active in the standard spec. Their equivalences preserve the
associations with existing targets.

The branch implements generators and views in the twelve plan stages. All 680 high school
target permutations matched through 686 generator–view pairs. The matching comparison
found no removed earlier-grade pairs, and the candidate retains all earlier-grade image
bytes. The final affected render produced 424 images with zero render failures. The
byte-level audit checked all 7,364 CCSS images and found no train/validation duplicates.
It reported three redundant groups within earlier-grade training data. The split check
passed.

### Implementation ownership updates

| Targets | Implemented evidence |
|---|---|
| N-Q.A.1 | The existing display-scale pair asks for the tick increment. The category-count view declines targets requesting `Scope.StepMagnitude`. |
| A-SSE.A.1a–b | `contextual-algebra-expressions` attaches a named meaning and units to highlighted parts, including the variable exponent in a growth context. |
| A-REI.B.3 | `affine-solution-set-relations` supplies symbolic coefficient conditions and strict or inclusive inequalities, including zero-pivot cases. |
| A-CED.A.1 | `contextual-affine-quadratic-equations` supplies the positive-domain affine and quadratic examples. The rational and exponential examples reuse the existing travel and growth owners. `contextual-affine-inequalities` supplies the whole-item budget cases. |
| A-CED.A.2 and F-BF.A.1a | `contextual-quantity-equation` and `context-function-calculation-steps` share O15. The explicit equation leaf also covers the O4 exponential situation. `contextual-joint-quantity-equation` covers implicit cost equations. The original affine equation checklist applies to its established pair. |
| F-IF.A.1 | General sets extend `function-correspondences`. Equation membership uses `function-graph-equation-membership` for both finite and continuous cases. |
| F-IF.B.4, B.6 and C.8a | The three contextual producers named under O1 and O5 supply the additional graph, table, signed rate and physical-domain evidence. The two B.4 learner actions have separate leaves. |
| F-IF.C.7 | `function-feature-graph-construction` covers the remaining nonpolynomial graph types and linear and quadratic features. `sinusoidal-function-graphing` reuses O6 and checks one complete cycle. The existing polynomial view requires a polynomial target. |
| F-IF.C.9 | `function-family-comparison-pairs` covers the five new family comparisons. The six common-interval rate variants reuse the Grade 8 affine pair. |
| F-LE.A.3 | `eventual-growth-relations` supplies a finite checked horizon and a bound that proves the ordering persists outside the graph window. |
| G-CO.A.2–3 and G-SRT.A.2 | The isometry, polygon symmetry, similarity decision and triangle correspondence tasks have typed producers. The original plane transformation records remain usable by the earlier-grade tasks. |
| G-CO.C.9–11 | `euclidean-theorem-relations` supplies nine proofs, including median concurrency, opposite-angle congruence and diagonal bisection. The existing angle producer supplies the other two proofs to `euclidean-theorem-proof`. |
| G-GMD.A.3 and B.4 | One pyramid calculation leaf handles diagram and story prompts. Two dedicated inversion leaves remain as approved. `spatial-solid-sections` supplies the additional planar slices. |
| G-MG.A.2 | `spatial-density-relations` supplies the four spatial scale variants with an exact density and a second-region estimate. |
| S-ID.B.5 | `bivariate-relative-frequency-tables` reuses the established count generation and provides the joint, marginal and conditional denominator task through a dedicated view. |

### Visual validation

The first Gemini review passed 7,344 images and identified 20 failures. The corrections
include valid inequality notation, readable graph and diagram evidence, a complete
paper-folding construction, and an exact generic plane-map label set. The recheck requested
fresh judgments for 72 images. All 7,364 images then passed VQA, including the 1,560 high
school images and 92 earlier-grade images whose ontology label definitions changed in
preview 12.

### Pull request review follow-up

The follow-up to the [dataset review](https://github.com/christian-bick/edugraph-dataset/pull/26)
keeps the approved target definitions. Triangle proofs now use the claimed criterion,
and the solid-volume figures distinguish derivation from comparison by equal sections.
Function evaluation uses admissible inputs. The bare signed-affine graph has its own
draw, and the scaled covariation route requests an affine relation over the full domain.
Reference-value questions show the relevant display before the learner chooses its
reference. Eventual-growth questions ask learners to predict from the observed gaps.
The solution uses the growth factors to verify the ordering and the widening gap
beyond the table.

The similar-triangle diagrams show the scale change and use consistent vertex labels.
Density solutions state the reduced rate, and design solutions verify each constraint
before establishing the optimum. Multiplicative-rule practice uses nonunit ratios when
learners infer the rule from observations. Tables identify the ordered pairs when the
target calls for both representations. Finite geometric sums still allow a unit ratio.
Curved correlation cases show weak positive, zero and weak negative linear association.
Shared function code uses names that describe its behavior, and parity questions leave
the symmetry for the learner to determine. Its existing graph producer still owns those
function-property tasks. Regression tests cover the affine routes and the reported
generator error paths.

Congruence comparisons use primes on the second figure in both possible outcomes, so
the notation leaves the congruence decision open. One-sided inference tasks retain
the stated direction even when the observed result runs against it. The simulated
margin-of-error prompt distinguishes the simulation model parameter from the survey
estimate, and the complex-plane question marks its given point in the givens color.

The user approved six checklist edits for this follow-up. They specify the givens or
figure in question mode and the answer and reasoning in solution mode for reference
choice, solid-volume derivation, solid-revolution identification, circle-circumference
derivation, pyramid-volume calculation and spatial density. The stable ontology pin was
explicitly requested earlier. The user confirmed that the original rollout checklists
need no separate sign-off. The review flags exercise variety and the relationship
between view identity and labels for future dataset evaluation.

Against the reviewed revision `390df65b`, the normalized CCSS target set and semantic
generator–view pairs are identical. Eighteen pairs have new generation plans. All
5,804 K–8 rows retain their image bytes, labels and VQA keys. The high school rows
retain the same sample keys. Of those rows, 108 have new image bytes. Two graph rows
lose unsupported signed-affine fallback labels, and four plain-table rows lose the
extra ordered-pair label. The full image audit and split check passed with the three
previously recorded within-training redundancies.

Gemini passed all 7,364 samples. Against the reviewed candidate, 128 rows have new
validation keys. The affected checks passed, and the three generators named in the
review now have 100% statement and branch coverage. The complete Windows PR test
run passed 12,849 tests and hit four timeouts in earlier-grade files. All 68 tests
in those three files passed on a one-worker rerun with the original time limits.
The long argument-file route passed the implementation audit for the full PR with
zero review signals.
