# CCSS High School A-CED Target-Spec Plan

Part of the [consolidated high school plan](ccss-highschool.md), step 3 of its suggested order. The exponential case of `A-CED.A.1-model-and-solve-equation` waits for the growth-model owner of step 5 (O4).

## Source Scope

| Leaf | Source quotation |
|---|---|
| `A-CED.A.1` | “Create equations and inequalities in one variable and use them to solve problems. Include equations arising from linear and quadratic functions, and simple rational and exponential functions.” |
| `A-CED.A.2` | “Create equations in two or more variables to represent relationships between quantities; graph equations on coordinate axes with labels and scales.” |
| `A-CED.A.3` | “Represent constraints by equations or inequalities, and by systems of equations and/or inequalities, and interpret solutions as viable or nonviable options in a modeling context. For example, represent inequalities describing nutritional and cost constraints on combinations of different foods.” |
| `A-CED.A.4` | “Rearrange formulas to highlight a quantity of interest, using the same reasoning as in solving equations. For example, rearrange Ohm’s law V = IR to highlight resistance R.” |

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

A bare module ID means reuse, △ means expand, and ＋ means new. A module that another high school plan owns is listed bare with that plan and the decision ID of the consolidated plan. It is new to the catalog and lands with its owner.

| Leaf / competency | Proposed labels and dimensions | Evidence required from a future artifact | Implementation TODO | Generator | View |
|---|---|---|---|---|---|
| `A-CED.A.1-model-and-solve-equation` — Create a one-variable equation and use it to answer the problem. | `Area.AlgebraicModeling`, `Area.Equation`, `Area.EquationSolving`, `Scope.SingleVariable`, `Ability.TextualReception`, `Ability.Formalization`, `Ability.ProcedureExecution`, `Ability.ResultInterpretation`. Apply the equation-family alternatives below. | From a situation, name the unknown, write the governing equation, solve over the admissible domain, and state what the answer means. Examples include an area condition, a travel-time equation with an excluded speed, and a growth threshold reached at equality. | `contextual-equation-modeling-and-solution` | △ `algebra-equations` (affine), `quadratic-equations` (A-REI, O1), `restricted-domain-equations` (A-REI), `growth-model-laws` (F-LE, O4) | ＋ `algebra-equation-model-solve-interpret` |
| `A-CED.A.1-model-and-solve-inequality` — Create a one-variable inequality and use it to answer the problem. | `Area.AlgebraicModeling`, `Area.Inequality`, `Area.InequalitySolving`, `Scope.SingleVariable`, `Ability.TextualReception`, `Ability.Formalization`, `Ability.ProcedureExecution`, `Ability.ResultInterpretation`. Fixed conjunction. | Build an inequality from a limit or requirement, solve it, then report the allowable quantities. Distinguish “under budget” from “at most the budget”, including the boundary and any whole-item restriction. | `contextual-inequality-modeling-and-solution` | △ `algebra-inequalities` | ＋ `algebra-inequality-model-solve-interpret` |
| `A-CED.A.2-model-quantity-relationship` — Create an equation in two or more variables that represents a relationship between quantities. | `Area.AlgebraicModeling`, `Area.Equation`, `Ability.TextualReception`, `Ability.Formalization`. Apply the relationship alternatives below. | From a described situation, name each varying quantity with its unit and write one equation that relates them. Cover explicit rules for a dependent quantity and implicit relations such as the combined-price condition `8a + 5b = 100`. Include a relation among three quantities. | `quantity-relationship-equations` | `signed-affine-quantity` (affine), ＋ `quadratic-rational-contexts` (quadratic, O15), `growth-model-laws` (exponential, O4, F-LE). The implicit producer is open. | `signed-affine-model-construction`, △ `algebra-dependent-equation-model` |
| `A-CED.A.2-graph-quantity-relationship` — Graph the equation on coordinate axes with labels and scales. | `Area.Equation`, `Area.OrderedCoordinatePair`, `Scope.TwoVariables`, `Scope.CartesianCoordinateSystem`, `Scope.GraphicalAlgebraicRepresentation`, `Scope.StepMagnitude`, `Ability.VisualArticulation`. Alternatives `[Area.AffineExpressionDependence, Area.LineGraphing]`, `[Area.QuadraticExpressionDependence]`, `[Area.ExponentialExpressionDependence]`. | Give the equation and its quantities. The learner assigns a quantity and unit to each axis, chooses and labels a tick increment for each axis so the scales show the admissible domain, and draws all ordered pairs that satisfy the equation on that domain. A whole-item restriction yields separate points. | `quantity-relationship-graphs` | △ `algebra-covariation` and △ `signed-affine-quantity` for affine graphs. The quadratic and exponential graph producers are open. | ＋ `algebra-relation-scaled-graph` |
| `A-CED.A.3-represent-contextual-constraints` — Translate stated restrictions into a symbolic constraint or simultaneous system. | `Area.AlgebraicModeling`, `Scope.VerbalAlgebraicRepresentation`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.Formalization`. Apply the constraint alternatives below. | A short specification gives quantities, limits and units. Ask the learner to write each condition on the same variables, preserving equality, strictness, inclusivity and simultaneous applicability. For example, express an exact order size together with a spending cap. | `contextual-constraint-representation-and-viability` | ＋ `contextual-constraint-models` | ＋ `contextual-constraint-formalization` |
| `A-CED.A.3-interpret-feasible-options` — Interpret candidate solutions as viable or nonviable options. | `Area.RelationSatisfaction`, `Scope.VerbalAlgebraicRepresentation`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.ResultInterpretation`. Apply the constraint alternatives below. | Give the context, constraints and proposed choices. Test each assignment against the relevant conditions, identify a binding or violated condition, and explain what that means for the choice. Include an option that meets the algebraic restrictions but violates a stated real-world restriction such as whole servings. | `contextual-constraint-representation-and-viability` | ＋ `contextual-constraint-models` | ＋ `contextual-constraint-viability` |
| `A-CED.A.4-rearrange-formula` — Express a selected quantity in terms of the other symbolic quantities. | `Area.Equation`, `Area.EquationSolving`, `Area.Parameter`, `Area.ConstraintTransformationLogic`, `Scope.SingleVariable`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureExecution`. Fixed conjunction. | Give a named relationship and a requested subject. Show reversible steps with the other quantities held fixed and retain the conditions for the result. For `V = IR`, produce `R = V/I` for `I ≠ 0`. If the starting domain permits zero current, account for that case separately. | `literal-formula-rearrangement` | ＋ `literal-formulas` | ＋ `formula-subject-rearrangement` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | 0 | 0 |
| `implementationTodos` | 7 | 24 |
| `ontologyTodos` | 0 | n/a |
| `beyondScope` | 0 | n/a |
| `equivalentTargets` | 0 declarations | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

1. **Count the variables designated by the question (P3).** For `model-quantity-relationship`, the three explicit alternatives combine `Area.NumericFunction`, `Area.IndependentVariable` and `Area.DependentVariable` with affine, quadratic or exponential dependence. The affine case retains the Grade 8 construction task and all three retain their F-BF overlap. The implicit alternatives combine `Area.AffineExpressionDependence` and `Area.VaryingVariable` with `Scope.TwoVariables` or `Scope.ThreeVariables`: the prompt names two or three jointly unknown quantities and asks for their constraint. The graph task designates both coordinates by asking for all admissible pairs. Checking fully specified options in A.3 and finding one formula subject with the other quantities fixed in A.4 do not designate multiple unknowns. [Variable cardinality #101](https://github.com/christian-bick/edugraph-ontology/issues/101)
2. **Distinguish model families from modeling actions.** For `model-and-solve-equation`, apply one `Area` variant from `AffineExpressionDependence`, `QuadraticExpressionDependence`, `RationalExpressionDependence` and `ExponentialExpressionDependence`. Generate genuine nonpolynomial rational examples with original denominator restrictions and genuine variable-exponent examples. These families qualify the equation after bringing the sides together, as defined in the pinned catalog. The leaf explicitly assigns this list to equations. Inequality examples cover strict and inclusive limits without importing that list as a requirement.
3. **Keep the kind of constraint visible.** For both A-CED.A.3 builders, use `applyLabelVariants` with the alternatives `[Area.Equation]`, `[Area.Inequality]`, `[Area.SystemOfEquations]`, `[Area.SystemOfInequalities]`, and `[Area.ConstraintSystem, Area.Equation, Area.Inequality]`. The last choice demands a shared assignment and both kinds of statement. Written quantities and conditions provide the verbal representation. The answer to the formalization task or the given system in the viability task supplies the symbolic one.
4. **Treat formula coefficients and the requested subject according to their roles.** Other letters may vary between instances. Hold them fixed while isolating the subject within one instance. This fits `Area.Parameter` and `Scope.SingleVariable`. A problem giving numerical values and asking for substitution exercises a different action.
5. **Reception and interpretation (C2).** A-CED.A.1 and `interpret-feasible-options` explain what a computed solution or a tested candidate means for the question the situation poses. They carry `Ability.ResultInterpretation`. The situation arrives as text, so the A.1 and A.2 modeling builders carry `Ability.TextualReception`, as `7.EE.B.4a-model-equation` and `8.F.B.4-construct-linear-model` do.

### Implementation Design Decisions

A-CED.A.2 owns `quadratic-rational-contexts` (O15). Its payload supplies a situation, named quantities and units, the admissible input domain, an explicit rule and a checked example input and output. A-CED requests the quadratic profile. F-BF.A.1a requests both profiles. Its rational tasks preserve the original domain exclusions and use a denominator that still depends on the input after cancellation. Both the high school equation profile of `algebra-dependent-equation-model` and the F-BF view `context-function-calculation-steps` accept this payload. The former asks for the equation, the latter for a reusable procedure. The existing affine data from `algebra-covariation` also support the F-BF steps view.

During implementation, verify producer coverage for two A-CED.A.2 cases. Check whether the single-equation profile of A.3’s planned `contextual-constraint-models` can represent two and three jointly varying quantities. For the quadratic and exponential scaled graphs, verify that each proposed producer supplies quantity names and units for the axes, the admissible domain and the evidence needed to draw the locus.

#### Label Ownership

| Target family | Claim / dimension | Expected capability owner | Required artifact evidence |
|---|---|---|---|
| `model-and-solve-equation` | `Area.AlgebraicModeling`, `Area.Equation`, `Area.EquationSolving`, `Scope.SingleVariable` and the selected dependence Area | `algebra-equations` for affine models, `quadratic-equations` and `restricted-domain-equations` (both owned by the A-REI plan), `growth-model-laws` (owned by the F-LE plan, O4) | Each family generator serves the bare and the contextual task, as `algebra-equations` already does for Grade 7. A contextual profile supplies named quantities, one designated unknown, a justified equation of the selected family, the original domain and the complete admissible solution. |
| `model-and-solve-equation` | `Ability.TextualReception`, `Ability.Formalization`, `Ability.ProcedureExecution`, `Ability.ResultInterpretation` | `algebra-equation-model-solve-interpret` | A sibling leaf of `algebra-equation-model-solve` that shares its rendering (`SPEC-V6`, `IMPL-V9`). The live view keeps its Grade 6 and 7 contract. The new leaf asks the learner to formulate the equation from the situation, show the algebra and explain the domain-correct answer in context. |
| `model-and-solve-inequality` | `Area.AlgebraicModeling`, `Area.Inequality`, `Area.InequalitySolving`, `Scope.SingleVariable` | `algebra-inequalities` | One named unknown, a contextual order condition and its solution set with correct endpoint and domain. |
| `model-and-solve-inequality` | `Ability.TextualReception`, `Ability.Formalization`, `Ability.ProcedureExecution`, `Ability.ResultInterpretation` | `algebra-inequality-model-solve-interpret` | A sibling leaf of `algebra-inequality-model-solve` (`SPEC-V6`, `IMPL-V9`). Require the learner to write the inequality, work out its admissible values and interpret that range using the problem's quantities. |
| `model-quantity-relationship` | `Area.AlgebraicModeling`, `Area.Equation` and the selected relationship alternative | `signed-affine-quantity` for explicit affine rules, `quadratic-rational-contexts` for quadratic rules (O15), `growth-model-laws` for exponential rules (O4). Assess the single-equation profile of A.3’s planned `contextual-constraint-models` for implicit relations. | Named quantities with units and one equation relating them. Explicit rules designate the input and the output. The implicit profile relates two or three designated unknown quantities (`Scope.TwoVariables` or `Scope.ThreeVariables`) without assigning an output. |
| `model-quantity-relationship` | `Ability.TextualReception`, `Ability.Formalization` | `signed-affine-model-construction` for explicit affine rules, `algebra-dependent-equation-model` for the other alternatives | The learner writes an equation from the situation. In the high school explicit-rule profile the answer gives the output in terms of its input. The implicit prompt asks for the condition the quantities jointly satisfy. |
| `graph-quantity-relationship` | `Area.Equation`, `Scope.TwoVariables` and the selected dependence Area | `algebra-covariation` and `signed-affine-quantity` for affine graphs. Verify a graph-ready producer for the quadratic and exponential alternatives. | The equation, its quantities and units, the admissible domain and exact points of the locus. |
| `graph-quantity-relationship` | `Area.OrderedCoordinatePair`, `Area.LineGraphing` for lines, `Scope.CartesianCoordinateSystem`, `Scope.GraphicalAlgebraicRepresentation`, `Scope.StepMagnitude`, `Ability.VisualArticulation` | `algebra-relation-scaled-graph` | A sibling leaf of `algebra-covariation-table-graph` (`SPEC-V6`). The Grade 6 view also claims the table and `Ability.Formalization` and keeps its contract. The learner’s graph shows the locus and labeled ticks from which the chosen increment on each axis can be read. |
| `represent-contextual-constraints` | `Area.AlgebraicModeling` and the chosen constraint Area(s) | `contextual-constraint-models` | Identify quantities, constraints and their mathematical relationship. The variables and their interpretation agree across all conditions. |
| `represent-contextual-constraints` | `Scope.VerbalAlgebraicRepresentation`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.Formalization` | `contextual-constraint-formalization` | Present the original restrictions in words and elicit the corresponding symbolic conditions. |
| `interpret-feasible-options` | `Area.RelationSatisfaction` and the chosen constraint Area(s) | `contextual-constraint-models` | A candidate and its truth value for every relevant condition permit an independently checkable viability decision. |
| `interpret-feasible-options` | `Scope.VerbalAlgebraicRepresentation`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.ResultInterpretation` | `contextual-constraint-viability` | Give the symbolic model alongside its verbal constraints and ask what each candidate means for an actual decision. |
| `rearrange-formula` | `Area.Equation`, `Area.EquationSolving`, `Area.Parameter`, `Area.ConstraintTransformationLogic`, `Scope.SingleVariable` | `literal-formulas` | A designated subject, fixed symbolic quantities, an original relationship, the legal transformations and the resulting equivalent condition on the stated domain. |
| `rearrange-formula` | `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureExecution` | `formula-subject-rearrangement` | Present the original formula in symbols and request equivalent symbolic work that exposes the subject and preserves any side condition. |

#### Expected Active Matches

Pass 2 found one match across the 23 implementation permutations. The explicit affine case of `A-CED.A.2-model-quantity-relationship` shares the Grade 8 pair `signed-affine-quantity#signed-affine-model-construction`. All three graphing permutations remain unmatched. The live planar-system producer requires two lines. The future constraint producer needs one implicit relation among two or three quantities, and the nonlinear graph producers need named quantities, units, admissible inputs and sufficient data to plot the relation.

#### Matching-Diff Review

1. `algebra-equations#algebra-equation-model-solve` covers elementary models and the Grade 7 two-step fare and ticket problems, with rational numbers and a particular side structure. A-CED.A.1 expands `algebra-equations` for affine models and uses the family generators for the other equation families. The live leaf view declares `Ability.TextualReception`, `Ability.Formalization` and `Ability.ProcedureExecution` for its Grade 6 and 7 targets. Adding `Ability.ResultInterpretation` there would relabel those samples, so A-CED.A.1 gets the sibling leaf `algebra-equation-model-solve-interpret`. Grade 7 keeps result interpretation in its own view, `algebra-inequality-context-interpretation`.
2. `algebra-inequalities#algebra-inequality-model-solve` handles strict two-step thresholds. Its modeled profiles encode strict signs and a multistep target. Expanding the generator should allow inclusive bounds and problems whose statement does not prescribe a step count. The sibling leaf `algebra-inequality-model-solve-interpret` adds the interpretation.
3. Check `planar-linear-systems` and `algebra-dependent-equation-model` against contextual constraint formalization and viability. Solving an affine system or constructing a proportional relationship does not establish a path across the reviewed single, simultaneous and mixed constraints. Also check `algebra-inequalities#algebra-inequality-model`, which formalizes a single Grade 6 constraint. Check any future candidate by reading its actual question.
4. Re-run the production diff after authoring. Changes to older targets or current-module matches for these implementation TODOs require investigation.
5. For `A-CED.A.2-model-quantity-relationship`, confirm that the explicit affine permutation has the same labels and live pair as `8.F.B.4-construct-linear-model`. Verify the quadratic case on `quadratic-rational-contexts#algebra-dependent-equation-model` and the exponential case on the same view with `growth-model-laws` once implemented. Check that the three Grade 6 views retain their affine pairs and that F-BF’s rational profile is admitted only by a matching high school target.
6. `A-CED.A.2-graph-quantity-relationship` must not match `algebra-covariation#algebra-covariation-table-graph`. That view requires the table and `Ability.Formalization`. Check the adjacency to F-IF.C.7a, which graphs a symbolic function with its features and carries `Area.NumericFunction` and `Scope.SymbolicAlgebraicRepresentation`.

#### Distinctness Review

- A-CED.A.1 starts with a situation and ends with a solved, interpreted answer. A-CED.A.3 asks for a model alone or for a decision about supplied options. Some tasks use the same underlying equation or inequality.
- Grade 7 `7.EE.B.4a-model-equation` and `7.EE.B.4b-model-inequality` overlap on particular stories. Their stated forms, rational inputs and step constraints do not exhaust A-CED.A.1.
- The explicit affine permutation of `A-CED.A.2-model-quantity-relationship` is identical to `8.F.B.4-construct-linear-model` and will deduplicate to it when the broader target becomes active (C3). The definition also covers nonlinear rules, implicit relations and more than two quantities, so no equivalence is declared (`TSPEC-8`). F-BF.A.1a shares the three explicit A-CED permutations. The affine case uses the Grade 8 pair. The quadratic case uses `quadratic-rational-contexts` (O15), and the exponential case uses `growth-model-laws` (O4). F-BF.A.1a also requests the rational O15 profile. `6.EE.C.9-tabulate-and-graph-covariation` forms a table and plots its points, while `graph-quantity-relationship` draws the locus on axes the learner labels and scales. A-CED.A.4 and A-REI.B.3 overlap when a formula is linear in its subject. Rearranging a given quantity relationship and solving a given linear constraint still have different full domains.
- Review these predictions against `target-distinctness.md` after authoring. No semantic equivalence is proposed.

## Open Questions

None.

## Implementation notes

A.1 uses `contextual-affine-quadratic-equations`, `restricted-domain-equations` and `growth-model-laws` on the same modeling-and-solving leaf. `contextual-affine-inequalities` supplies whole-item inequalities with exact and nonexact budget boundaries. In A.2, `contextual-quantity-equation` shares the O15 explicit rules with F-BF. `contextual-joint-quantity-equation` uses the two- and three-variable cost cases of `contextual-constraint-models`.
