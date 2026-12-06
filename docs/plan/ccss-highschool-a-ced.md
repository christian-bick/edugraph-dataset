# CCSS High School A-CED Target-Spec Plan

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
| `A-CED.A.2` — Create an equation relating two or more varying quantities. | `multivariable-constraint-cardinality` | Add `Scope.MultipleVariables` as a specialization of `Scope.VariableCardinality`. Count jointly designated variables of the relation, excluding fixed parameters. In a combined-price problem, define ticket quantities and derive `8a + 5b = 100`. A further ticket type gives a relation on triples. |
| `A-CED.A.2` — Graph such an equation on labeled, scaled coordinate axes. | `multivariable-constraint-cardinality` | The same Scope specialization identifies the arity of the relation being graphed. Ask for the locus, attach a quantity, unit where applicable, and scale to each axis, and respect the domain. For a third varying quantity, a labeled 3D plot or a clearly specified family of sections can convey its effect. |

### Proposed Implementation TODOs

A bare module ID means reuse, △ means expand, and ＋ means new.

| Leaf / competency | Proposed labels and dimensions | Evidence required from a future artifact | Implementation TODO | Generator | View |
|---|---|---|---|---|---|
| `A-CED.A.1-model-and-solve-equation` — Create a one-variable equation and use it to answer the problem. | `Area.AlgebraicModeling`, `Area.Equation`, `Area.EquationSolving`, `Scope.SingleVariable`, `Ability.Formalization`, `Ability.ProcedureExecution`, `Ability.ResultInterpretation`. Apply the equation-family alternatives below. | From a situation, name the unknown, write the governing equation, solve over the admissible domain, and state what the answer means. Examples include an area condition, a travel-time equation with an excluded speed, and a growth threshold reached at equality. | `contextual-equation-modeling-and-solution` | ＋ `one-variable-equation-models` | △ `algebra-equation-model-solve` |
| `A-CED.A.1-model-and-solve-inequality` — Create a one-variable inequality and use it to answer the problem. | `Area.AlgebraicModeling`, `Area.Inequality`, `Area.InequalitySolving`, `Scope.SingleVariable`, `Ability.Formalization`, `Ability.ProcedureExecution`, `Ability.ResultInterpretation`. Fixed conjunction. | Build an inequality from a limit or requirement, solve it, then report the allowable quantities. Distinguish “under budget” from “at most the budget”, including the boundary and any whole-item restriction. | `contextual-inequality-modeling-and-solution` | △ `algebra-inequalities` | △ `algebra-inequality-model-solve` |
| `A-CED.A.3-represent-contextual-constraints` — Translate stated restrictions into a symbolic constraint or simultaneous system. | `Area.AlgebraicModeling`, `Scope.VerbalAlgebraicRepresentation`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.Formalization`. Apply the constraint alternatives below. | A short specification gives quantities, limits and units. Ask the learner to write each condition on the same variables, preserving equality, strictness, inclusivity and simultaneous applicability. For example, express an exact order size together with a spending cap. | `contextual-constraint-representation-and-viability` | ＋ `contextual-constraint-models` | ＋ `contextual-constraint-formalization` |
| `A-CED.A.3-interpret-feasible-options` — Interpret candidate solutions as viable or nonviable options. | `Area.RelationSatisfaction`, `Scope.VerbalAlgebraicRepresentation`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.ResultInterpretation`. Apply the constraint alternatives below. | Give the context, constraints and proposed choices. Test each assignment against the relevant conditions, identify a binding or violated condition, and explain what that means for the choice. Include an option that meets the algebraic restrictions but violates a stated real-world restriction such as whole servings. | `contextual-constraint-representation-and-viability` | ＋ `contextual-constraint-models` | ＋ `contextual-constraint-viability` |
| `A-CED.A.4-rearrange-formula` — Express a selected quantity in terms of the other symbolic quantities. | `Area.Equation`, `Area.EquationSolving`, `Area.Parameter`, `Area.ConstraintTransformationLogic`, `Scope.SingleVariable`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureExecution`. Fixed conjunction. | Give a named relationship and a requested subject. Show reversible steps with the other quantities held fixed and retain the conditions for the result. For `V = IR`, produce `R = V/I` for `I ≠ 0`. If the starting domain permits zero current, account for that case separately. | `literal-formula-rearrangement` | ＋ `literal-formulas` | ＋ `formula-subject-rearrangement` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | 0 | 0 |
| `implementationTodos` | 5 | 16 |
| `ontologyTodos` | 2 | n/a |
| `beyondScope` | 0 | n/a |
| `equivalentTargets` | 0 declarations | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

1. **Count the variables designated by the relation.** The pinned v0.39.0 definition of `Scope.VariableCardinality` gives `x² + y² = 1` as its two-variable example. Its only released specialization is `Scope.SingleVariable`. The parent would also admit a one-variable equation. `Scope.TwoDimensional` describes spatial dimension. A graph of a one-input function can be drawn on planar axes, and a relation in two variables may fail to define a function. Reuse the proposed `Scope.MultipleVariables` for both A-CED.A.2 actions. A pair or larger tuple of named quantities jointly constrained by the equation makes the claim visible.
2. **Distinguish model families from modeling actions.** For `model-and-solve-equation`, apply one `Area` variant from `AffineExpressionDependence`, `QuadraticExpressionDependence`, `RationalExpressionDependence` and `ExponentialExpressionDependence`. Generate genuine nonpolynomial rational examples with original denominator restrictions and genuine variable-exponent examples. These families qualify the equation after bringing the sides together, as defined in the pinned catalog. The leaf explicitly assigns this list to equations. Inequality examples cover strict and inclusive limits without importing that list as a requirement.
3. **Keep the kind of constraint visible.** For both A-CED.A.3 builders, use `applyLabelVariants` with the alternatives `[Area.Equation]`, `[Area.Inequality]`, `[Area.SystemOfEquations]`, `[Area.SystemOfInequalities]`, and `[Area.ConstraintSystem, Area.Equation, Area.Inequality]`. The last choice demands a shared assignment and both kinds of statement. Written quantities and conditions provide the verbal representation. The answer to the formalization task or the given system in the viability task supplies the symbolic one.
4. **Treat formula coefficients and the requested subject according to their roles.** Other letters may vary between instances. Hold them fixed while isolating the subject within one instance. This fits `Area.Parameter` and `Scope.SingleVariable`. A problem giving numerical values and asking for substitution exercises a different action.

### Implementation Design Decisions

#### Label Ownership

| Target family | Claim / dimension | Expected capability owner | Required artifact evidence |
|---|---|---|---|
| `model-and-solve-equation` | `Area.AlgebraicModeling`, `Area.Equation`, `Area.EquationSolving`, `Scope.SingleVariable` and the selected dependence Area | `one-variable-equation-models` | Named quantities, one designated unknown, a justified equation of the selected family, original domain and complete admissible solution. |
| `model-and-solve-equation` | `Ability.Formalization`, `Ability.ProcedureExecution`, `Ability.ResultInterpretation` | `algebra-equation-model-solve` | Ask the learner to formulate the equation from the situation, show the algebra and explain the domain-correct answer in context. |
| `model-and-solve-inequality` | `Area.AlgebraicModeling`, `Area.Inequality`, `Area.InequalitySolving`, `Scope.SingleVariable` | `algebra-inequalities` | One named unknown, a contextual order condition and its solution set with correct endpoint and domain. |
| `model-and-solve-inequality` | `Ability.Formalization`, `Ability.ProcedureExecution`, `Ability.ResultInterpretation` | `algebra-inequality-model-solve` | Require the learner to write the inequality, work out its admissible values and interpret that range using the problem's quantities. |
| `represent-contextual-constraints` | `Area.AlgebraicModeling` and the chosen constraint Area(s) | `contextual-constraint-models` | Identify quantities, constraints and their mathematical relationship. The variables and their interpretation agree across all conditions. |
| `represent-contextual-constraints` | `Scope.VerbalAlgebraicRepresentation`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.Formalization` | `contextual-constraint-formalization` | Present the original restrictions in words and elicit the corresponding symbolic conditions. |
| `interpret-feasible-options` | `Area.RelationSatisfaction` and the chosen constraint Area(s) | `contextual-constraint-models` | A candidate and its truth value for every relevant condition permit an independently checkable viability decision. |
| `interpret-feasible-options` | `Scope.VerbalAlgebraicRepresentation`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.ResultInterpretation` | `contextual-constraint-viability` | Give the symbolic model alongside its verbal constraints and ask what each candidate means for an actual decision. |
| `rearrange-formula` | `Area.Equation`, `Area.EquationSolving`, `Area.Parameter`, `Area.ConstraintTransformationLogic`, `Scope.SingleVariable` | `literal-formulas` | A designated subject, fixed symbolic quantities, an original relationship, the legal transformations and the resulting equivalent condition on the stated domain. |
| `rearrange-formula` | `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureExecution` | `formula-subject-rearrangement` | Present the original formula in symbols and request equivalent symbolic work that exposes the subject and preserves any side condition. |

#### Expected Active Matches

The expected change is zero added and zero removed active pairs. The production matcher found no current pair for any proposed implementation permutation. These targets should stay unmatched until their respective implementation packages are ready.

#### Matching-Diff Review

1. `algebra-equations#algebra-equation-model-solve` covers elementary models and the Grade 7 two-step fare and ticket problems. Its generator fixes rational numbers and a particular side structure. A new producer can cover the wider equation families while the existing leaf view retains its task of formulating, solving and interpreting a model.
2. `algebra-inequalities#algebra-inequality-model-solve` handles strict two-step thresholds. Its view requires a multistep target and its current modeled profiles encode strict signs. Expansion should allow inclusive bounds and problems whose statement does not prescribe a step count.
3. Check `planar-linear-systems` and `algebra-dependent-equation-model` against contextual constraint formalization and viability. Solving an affine system or constructing a proportional relationship does not establish a path across the reviewed single, simultaneous and mixed constraints. Check any future candidate by reading its actual question.
4. Re-run the production diff after authoring. Changes to older targets or current-module matches for these implementation TODOs require investigation.

#### Distinctness Review

- A-CED.A.1 starts with a situation and ends with a solved, interpreted answer. A-CED.A.3 asks for a model alone or for a decision about supplied options. Some tasks use the same underlying equation or inequality.
- Grade 7 `7.EE.B.4a-model-equation` and `7.EE.B.4b-model-inequality` overlap on particular stories. Their stated forms, rational inputs and step constraints do not exhaust A-CED.A.1.
- The affine special cases of A-CED.A.2 overlap with Grade 8 `8.F.B.4-construct-linear-model`. A-CED.A.2 also admits implicit relations and more variables. A-CED.A.4 and A-REI.B.3 overlap when a formula is linear in its subject. Rearranging a given quantity relationship and solving a given linear constraint still have different full domains.
- Review these predictions against `target-distinctness.md` after authoring. No semantic equivalence is proposed.

## Open Questions

None.
