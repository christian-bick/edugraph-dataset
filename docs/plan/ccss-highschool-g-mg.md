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

| Leaf / competency | Ontology package | Missing ontology distinction / proposal |
|---|---|---|
| `G-MG.A.1` Use an idealized geometric figure, its dimensions and its properties to describe an object. | `geometric-idealization` | Propose `Area.GeometricIdealization` in Geometry. A worked model maps physical features to geometric quantities, e.g. the height and representative radius of a tapered trunk to the dimensions of a cylinder. |
| `G-MG.A.3` Find a geometric design that meets stated physical or proportional constraints. | `constrained-geometric-design` | Propose `Area.ConstrainedGeometricDesign` in Geometry. A dimensioned plan and its checks establish feasibility, e.g. a grid with a specified column ratio, gutter width and page width. |
| `G-MG.A.3` Optimize a geometric design against an objective while satisfying its constraints. | `constrained-geometric-design` | Propose `Area.GeometricDesignOptimization` as a specialization of `Area.ConstrainedGeometricDesign`. A cost or material model connects competing feasible dimensions to an optimum. |

The two Geometry packages are part of the filed joint proposal P1. Its five cases are defining a measurable quantity (N-Q.A.2), idealizing an object (G-MG.A.1), finding a feasible design and establishing an optimum (G-MG.A.3), and choosing an action using probabilities (S-MD.B.7). The three Geometry competencies remain ontology TODOs pending the choice of descriptors. [Ontology proposal #100](https://github.com/christian-bick/edugraph-ontology/issues/100)

### Proposed Implementation TODOs

A bare module id means reuse, △ means expand, and ＋ means new.

| Leaf / competency | Proposed labels and dimensions | Evidence required from a future artifact | Implementation TODO | Generator | View |
|---|---|---|---|---|---|
| `G-MG.A.2-apply-spatial-density` Apply an amount per unit of area or volume to a modeling decision. | Shared `Area.UnitDimensionality`, `Area.ProportionalScaling`, `Ability.ProcedureExecution` and `Ability.ResultInterpretation`. Apply alternatives `Scope.ImperialAreaScale`, `Scope.MetricAreaScale`, `Scope.ImperialVolumeScale`, `Scope.MetricVolumeScale`. | Give measured area or volume, an amount for that region and a second region. Ask for the average density with units, an estimate using the same density, and what the estimate assumes. Show how units cancel and interpret the result, e.g. residents per square mile times square miles gives estimated residents. | `spatial-density-modeling` | △ `unit-dimension-relations` | ＋ `spatial-density-model` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | 0 | 0 |
| `implementationTodos` | 1 | 4 |
| `ontologyTodos` | 3 | n/a |
| `beyondScope` | 0 | n/a |
| `equivalentTargets` | 0 declarations | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

1. **Real objects and idealized shapes.** The pinned ontology makes `Area.SpatialModeling` organizational through its drawing constituents. Its eligible drawing and solid descriptors describe producing a figure or studying a shape. The requested modeling step selects a figure, maps its dimensions onto features of the real object, and uses that correspondence to describe it. A photograph, diagram and written account can show all of this.
2. **Feasibility and optimality.** A design that satisfies a commission and a justification that no feasible design achieves a better objective answer different questions. One package can express their relationship through specialization. Exact Euclidean construction concerns what can be constructed with permitted operations. Constraint solving in algebra asks for the solution set, and derivative optimization requires calculus. The geometric design tasks also allow measurement, comparison, ratio reasoning or geometric argument. The typographic grid is an application of feasible design. The joint proposal asks which mathematical distinctions warrant domain-specific Areas and which learner actions share an Ability across domains. `Ability.ModelFormulation` remains a candidate for choosing a representation and mapping it to the real situation.
3. **Density as a compound rate.** The denominator scale fixes square or cubic units. The unit-composition and scaling claims together require relating an amount, the spatial measure and the resulting amount per unit measure. Accept per-area and per-volume uses as variants of this same mathematical work. An average density describes its own region directly. Transporting that rate to another region requires an assumption about comparable density. `Area.UnitDimensionality` is owned by `unit-dimension-relations`, which already models products and quotients of quantities with units for `6.RP.A.3d-unit-products-quotients`. Amount per unit of area or volume is such a quotient, so that generator is expanded with a density profile that also claims `Area.ProportionalScaling` for the second region. Its view `measure-unit-composition` claims `Ability.ProcedureExecution` with `Ability.ProcedureUnderstanding`, so the interpreting task needs a sibling leaf (`SPEC-V6`).

### Implementation Design Decisions

#### Label Ownership

| Target family | Claim / dimension | Expected capability owner | Required artifact evidence |
|---|---|---|---|
| Spatial density | `Area.UnitDimensionality` and `Area.ProportionalScaling` | Expanded `unit-dimension-relations` generator | Ordered quantities and their units, derived density, second measure and scaled amount. The solution shows the quotient and cancellation of the spatial denominator. |
| Spatial density | Each of `Scope.ImperialAreaScale`, `Scope.MetricAreaScale`, `Scope.ImperialVolumeScale`, `Scope.MetricVolumeScale` | Expanded `unit-dimension-relations` generator | The appropriate square or cubic unit appears in the source region, rate and comparison region. |
| Spatial density | `Ability.ProcedureExecution`, `Ability.ResultInterpretation` | New `spatial-density-model` leaf view | The question elicits the density calculation, its application, and an explanation of what the estimate means under the rate assumption. The solution checks dimensions and explains the result in context. |

#### Expected Active Matches

None. Expect zero active-pair additions and removals. The proposed density target should have no production match until the named implementation is complete.

#### Matching-Diff Review

1. Inspect `unit-rate-relations#unit-rate-problem`. Its standard price and speed stories and its fractional paint example do not express density per square or cubic unit. In the paint example area is the numerator. The future generator must expose which quantity occupies each role. The new view must ask the learner to interpret the estimate.
2. Check ordinary area and volume calculation views. Calculating the size of a region alone cannot establish the numerator, compound unit, or modeling assumption.
3. Inspect `unit-dimension-relations#measure-unit-composition`. It multiplies or divides quantities with units and marks the cancellation. The density target must not match it, and the Grade 6 target must keep its pair unchanged after the expansion. The new leaf adds the second region and the interpretation of the estimate.

#### Distinctness Review

- Compare `6.RP.A.3b-unit-rate-problems` and `7.RP.A.1-fractional-unit-rate`. They share proportional arithmetic. A spatial denominator and interpretation of the resulting estimate distinguish the density task. Surface and solid formula tasks supply at most one input to that model. Compare `6.RP.A.3d-unit-products-quotients` as well. It shares `Area.UnitDimensionality` and the generator. `Area.ProportionalScaling`, the area or volume scale and `Ability.ResultInterpretation` distinguish the density task.
- Review these predictions against `target-distinctness.md` in Pass 2.

## Open Questions

None.
