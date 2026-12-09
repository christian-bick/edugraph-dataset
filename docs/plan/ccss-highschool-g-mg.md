# CCSS High School G-MG Target-Spec Plan

Part of the [consolidated high school plan](ccss-highschool.md), step 9 of its suggested order.

## Source Scope

| Leaf | Source quotation |
|---|---|
| `G-MG.A.1` | “Use geometric shapes, their measures, and their properties to describe objects (e.g., modeling a tree trunk or a human torso as a cylinder).” |
| `G-MG.A.2` | “Apply concepts of density based on area and volume in modeling situations (e.g., persons per square mile, BTUs per cubic foot).” |
| `G-MG.A.3` | “Apply geometric methods to solve design problems (e.g., designing an object or structure to satisfy physical constraints or minimize cost; working with typographic grid systems based on ratios).” |

## Proposed Disposition

### Proposed Active Targets

None.

### Proposed Beyond-Scope Entries

None.

### Proposed Intentional Equivalences

None.

### Proposed Ontology TODOs

None.

### Proposed Implementation TODOs

A bare module id means reuse, △ means expand, and ＋ means new.

| Leaf / competency | Proposed labels and dimensions | Evidence required from a future artifact | Implementation TODO | Generator | View |
|---|---|---|---|---|---|
| `G-MG.A.1-idealize-physical-object` | `Area.GeometricIdealization`, `Ability.ConceptSpecification`, `Ability.RelevanceEvaluation`. Vary (`Area.RightCircularCylinder`, `Area.VolumeCalculation`) / (`Area.Rectangle`, `Area.AreaCalculation`). | Choose a figure for the purpose, map relevant observations to its dimensions, state a simplifying assumption and estimate the requested measure. For trunk volume choose a representative circumference and length. For site area choose representative sides. | `geometric-idealization` | ＋ `geometric-idealization-scenes` | ＋ `geometric-model-choice` |
| `G-MG.A.2-apply-spatial-density` Apply an amount per unit of area or volume to a modeling decision. | Shared `Area.UnitDimensionality`, `Area.ProportionalScaling`, `Ability.ProcedureExecution` and `Ability.ResultInterpretation`. Apply alternatives `Scope.ImperialAreaScale`, `Scope.MetricAreaScale`, `Scope.ImperialVolumeScale`, `Scope.MetricVolumeScale`. | Give measured area or volume, an amount for that region and a second region. Ask for the average density with units, an estimate using the same density, and what the estimate assumes. Show how units cancel and interpret the result, e.g. residents per square mile times square miles gives estimated residents. | `spatial-density-modeling` | △ `unit-dimension-relations` | ＋ `spatial-density-model` |
| `G-MG.A.3-produce-feasible-design` | `Area.ConstraintSystem`, `Area.RelationSatisfaction`, `Ability.SpatialGeneration`, `Ability.CorrectnessEvaluation`. Vary (`Area.Rectangle`, `Area.ProportionalScaling`, `Scope.TwoVariables`) / (`Area.RectangularPrism`, `Area.VolumeCalculation`, `Scope.ThreeVariables`). | Design a page grid with two unknown column widths, a required ratio and a fixed usable width including gutters. Or choose length, width and height for a container with capacity and dimensional restrictions. State the dimensions and verify every constraint. | `constrained-geometric-design` | ＋ `geometric-design-constraints` | ＋ `feasible-geometric-design` |
| `G-MG.A.3-establish-optimal-design` | `Area.ConstrainedOptimization`, `Area.ConstraintSystem`, `Ability.SpatialGeneration`, `Ability.CorrectnessEvaluation`, `Ability.DeductiveReasoning`. Vary (`Area.Rectangle`, `Area.PerimeterCalculation`, `Area.AreaCalculation`, `Scope.TwoVariables`, `Scope.DirectProof`) / (`Area.RectangularPrism`, `Area.VolumeCalculation`, `Area.SurfaceAreaCalculation`, `Scope.ThreeVariables`, `Scope.ProofByCases`). | Construct a feasible design and give a global optimality argument for its dimensions. Examples include maximizing enclosed area with a fixed perimeter and side limits, or minimizing surface material for a fixed box capacity over permitted sizes. | `constrained-geometric-design` | ＋ `geometric-design-constraints` | ＋ `optimal-geometric-design` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | 0 | 0 |
| `implementationTodos` | 4 | 10 |
| `ontologyTodos` | 0 | n/a |
| `beyondScope` | 0 | n/a |
| `equivalentTargets` | 0 declarations | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

1. **Real objects and idealized shapes.** The released `Area.GeometricIdealization` covers choosing an ideal figure for a physical object, mapping dimensions and identifying simplifications. The learner chooses relevant measurements and specifies how they fit the model. The two Ability claims follow this work. Estimating the error of the simplification would require a separate demand.
2. **Feasibility and optimality.** Both briefs impose simultaneous constraints. The page and rectangle prompts designate two unknown widths or side lengths. The container and box prompts designate three unknown dimensions. Fixed gutter widths, target capacity and the objective value do not enter those counts. Feasibility asks for a dimensioned solution and a check of every restriction (`Area.RelationSatisfaction`). Optimization adds the objective and a demonstration that every admissible alternative does no better (`Area.ConstrainedOptimization`). The issue resolution calls this last learner action “Justification”. The preview has no `Ability.Justification` entry. `Ability.DeductiveReasoning` expresses the argument from an attained bound or a complete comparison of the feasible choices. Both designs require `Ability.SpatialGeneration` and `Ability.CorrectnessEvaluation`. [Modeling resolution #100](https://github.com/christian-bick/edugraph-ontology/issues/100) · [Variable cardinality #101](https://github.com/christian-bick/edugraph-ontology/issues/101)
3. **Density as a compound rate.** The denominator scale fixes square or cubic units. The unit-composition and scaling claims together require relating an amount, the spatial measure and the resulting amount per unit measure. Accept per-area and per-volume uses as variants of this same mathematical work. An average density describes its own region directly. Transporting that rate to another region requires an assumption about comparable density. `Area.UnitDimensionality` is owned by `unit-dimension-relations`, which already models products and quotients of quantities with units for `6.RP.A.3d-unit-products-quotients`. Amount per unit of area or volume is such a quotient, so that generator is expanded with a density profile that also claims `Area.ProportionalScaling` for the second region. Its view `measure-unit-composition` claims `Ability.ProcedureExecution` with `Ability.ProcedureUnderstanding`, so the interpreting task needs a sibling leaf (`SPEC-V6`).

### Implementation Design Decisions

#### Label Ownership

| Target family | Claim / dimension | Expected capability owner | Required artifact evidence |
|---|---|---|---|
| Idealized shape | `Area.GeometricIdealization` and the selected shape and measure Areas | `geometric-idealization-scenes` | Observed dimensions, real-object features and a usable idealized model of the relevant extent. |
| Idealized shape | `Ability.ConceptSpecification`, `Ability.RelevanceEvaluation` | `geometric-model-choice` | Select a model, identify the relevant observations and account for the simplifying assumptions. |
| Feasible and optimal designs | `Area.ConstraintSystem`, `Scope.TwoVariables` / `Scope.ThreeVariables`, selected domain Areas and `Area.RelationSatisfaction` / `Area.ConstrainedOptimization` | `geometric-design-constraints` | Unknown dimensions, multiple restrictions and a feasible configuration. The optimization profile also supplies an objective and the admissible set or a sharp bound. |
| Design response | `Ability.SpatialGeneration`, `Ability.CorrectnessEvaluation` | `feasible-geometric-design` and `optimal-geometric-design` | Draw and dimension a solution, then check it against every restriction. |
| Optimality argument | `Ability.DeductiveReasoning` with `Scope.DirectProof` or `Scope.ProofByCases` | `optimal-geometric-design` | For rectangles, prove and attain the bound. For boxes, cover every feasible dimension triple and compare its material cost with the chosen design. |
| Spatial density | `Area.UnitDimensionality` and `Area.ProportionalScaling` | Expanded `unit-dimension-relations` generator | Ordered quantities and their units, derived density, second measure and scaled amount. The solution shows the quotient and cancellation of the spatial denominator. |
| Spatial density | Each of `Scope.ImperialAreaScale`, `Scope.MetricAreaScale`, `Scope.ImperialVolumeScale`, `Scope.MetricVolumeScale` | Expanded `unit-dimension-relations` generator | The appropriate square or cubic unit appears in the source region, rate and comparison region. |
| Spatial density | `Ability.ProcedureExecution`, `Ability.ResultInterpretation` | New `spatial-density-model` leaf view | The question elicits the density calculation, its application, and an explanation of what the estimate means under the rate assumption. The solution checks dimensions and explains the result in context. |

#### Expected Active Matches

None. Expect zero active-pair additions and removals. The model-choice and design leaves require new scene or constraint payloads and learner responses. The density target requires the named expansion of `unit-dimension-relations`.

#### Matching-Diff Review

1. Inspect `unit-rate-relations#unit-rate-problem`. Its standard price and speed stories and its fractional paint example do not express density per square or cubic unit. In the paint example area is the numerator. The future generator must expose which quantity occupies each role. The new view must ask the learner to interpret the estimate.
2. Check ordinary area and volume calculation views. Calculating the size of a region alone cannot establish the numerator, compound unit, or modeling assumption.
3. Inspect `unit-dimension-relations#measure-unit-composition`. It multiplies or divides quantities with units and marks the cancellation. The density target must not match it, and the Grade 6 target must keep its pair unchanged after the expansion. The new leaf adds the second region and the interpretation of the estimate.
4. Check that the design leaf elicits simultaneous constraints on the same unknown dimensions. The optimizing leaf must additionally establish a bound or check all admissible designs. Producing one feasible witness suffices only for the feasibility task.

#### Distinctness Review

- Compare `6.RP.A.3b-unit-rate-problems` and `7.RP.A.1-fractional-unit-rate`. They share proportional arithmetic. A spatial denominator and interpretation of the resulting estimate distinguish the density task. Surface and solid formula tasks supply at most one input to that model. Compare `6.RP.A.3d-unit-products-quotients` as well. It shares `Area.UnitDimensionality` and the generator. `Area.ProportionalScaling`, the area or volume scale and `Ability.ResultInterpretation` distinguish the density task.
- Review these predictions against `target-distinctness.md` in Pass 2.

## Open Questions

None.

## Implementation notes

A.2 uses `spatial-density-relations` for an amount per square or cubic unit and the corresponding second-region estimate. The four modes retain the planned metric and imperial unit scopes. The calculation uses an exact ratio and interprets the uniformity assumption.
