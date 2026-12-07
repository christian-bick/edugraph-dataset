# CCSS High School N-Q Target-Spec Plan

Part of the [consolidated high school plan](ccss-highschool.md), step 1 of its suggested order.

## Source Scope

The high-school Quantities domain maps to `src/spec/ccss/highschool-n-q.ts`. Quotations follow the tracked CCSS tree.

| Leaf | Source quotation |
|---|---|
| `N-Q.A.1` | “Use units as a way to understand problems and to guide the solution of multi-step problems; choose and interpret units consistently in formulas; choose and interpret the scale and the origin in graphs and data displays.” |
| `N-Q.A.2` | “Define appropriate quantities for the purpose of descriptive modeling.” |
| `N-Q.A.3` | “Choose a level of accuracy appropriate to limitations on measurement when reporting quantities.” |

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
| `N-Q.A.1` Choose the origin of a quantitative display | `quantitative-display-calibration` | Propose Area `DisplayReferenceValue` in the mathematics of graphical representation: the value at which a quantitative axis or scale begins, zero or nonzero, and its effect on the positions and apparent differences shown. Given data and a comparison to communicate, select and label a reference value and justify the choice for the display's intended use. The tick increment is not part of the proposal (P4). |
| `N-Q.A.1` Interpret the origin of a quantitative display | `quantitative-display-calibration` | Reuse the same Area. Read the reference value, then explain what a position or an apparent difference means relative to it. Include elapsed-time origins and data displays with an explicitly labeled nonzero axis start. |
| `N-Q.A.2` Define quantities for a descriptive model | `descriptive-model-quantities` | Specify what to count or measure, its unit or reference population, and the interval or normalization that makes comparisons meaningful. To compare crowding, for example, define passengers per usable square meter during a stated period. The open P1 proposal asks which Area and Ability capture the learner’s choice of an operational measure. [Modeling proposal #100](https://github.com/christian-bick/edugraph-ontology/issues/100) |

### Proposed Implementation TODOs

A bare module id means reuse, △ means expand and ＋ means new. New module ids are provisional.

| Leaf / competency | Proposed labels and dimensions | Evidence required from a future artifact | Implementation TODO | Generator | View |
|---|---|---|---|---|---|
| `N-Q.A.1-unit-guided-multistep-solution` Solve a multistep problem using units to choose and check the steps | Fixed `Area.UnitDimensionality`, `Scope.MultiStep`, `Ability.ProcedureComposition`, `Ability.ProcedureExecution` | Give quantities in context and the required output unit. Ask the learner to set up and carry out the chain. For example, combine area, coverage per liter and price per liter to find the total cost. The answer must show why each intermediate unit permits the next operation. | `dimensional-reasoning-with-quantities` | ＋ `dimensioned-quantity-models` | ＋ `quantity-unit-chain` |
| `N-Q.A.1-choose-formula-units` Assign consistent units to the quantities in a formula | Fixed `Area.UnitDimensionality`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.Formalization` | Supply the formula, meanings of the symbols and at least one unit constraint. Require a coherent assignment of units to the other symbols. For distance = rate × time, a rate in km/h and a distance in m require a conversion or a changed unit convention. Accept other consistent assignments when the givens permit them. | `dimensional-reasoning-with-quantities` | ＋ `dimensioned-quantity-models` | ＋ `formula-unit-assignment` |
| `N-Q.A.1-interpret-formula-units` Interpret units in a given formula | Fixed `Area.UnitDimensionality`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.Interpretation` | Identify what a coefficient or variable measures and explain how the chosen input units give the stated output unit. In a fare formula, the learner can distinguish the fixed charge in dollars from the rate in dollars per kilometer and explain why the terms can be added. | `dimensional-reasoning-with-quantities` | ＋ `dimensioned-quantity-models` | ＋ `formula-unit-meaning` |
| `N-Q.A.1-choose-display-scale` Choose the scale of a graph or data display | Fixed `Scope.StepMagnitude`, `Ability.LogicalInference`. Vary the display between [`Area.CoordinateAxes`, `Scope.CartesianCoordinateSystem`] and [`Area.FrequencyDistribution`, `Scope.BarGraph`]. | Give the data range, reference value, number of available equal intervals and a criterion for choosing readable ticks. Ask the learner to deduce a suitable increment and justify it. For example, to show values up to 54 from zero in six intervals, the increment must be at least 9. Of 5, 10 and 20, the smallest that fits is 10. | `quantitative-display-scales` | ＋ `quantitative-display-scales` | ＋ `display-scale-choice` |
| `N-Q.A.1-interpret-display-scale` Interpret the scale of a graph or data display | Fixed `Scope.StepMagnitude`, `Ability.Interpretation`. Vary the display between [`Area.CoordinateAxes`, `Scope.CartesianCoordinateSystem`] and [`Area.FrequencyDistribution`, `Scope.BarGraph`]. | Show a display with labeled ticks. Read the value of one interval, then explain what a marked position or an apparent difference represents. Include the same data drawn with two different increments. | `quantitative-display-scales` | ＋ `quantitative-display-scales` | ＋ `display-scale-interpretation` |
| `N-Q.A.3-choose-measurement-reporting-precision` Choose a defensible level of accuracy when reporting a measured quantity | Fixed `Area.NumericApproximation`, `Area.DecimalPrecision`, `Ability.CorrectnessEvaluation`. Vary the source of the reading between `Scope.ObservedMeasurement` and `Scope.ProvidedMeasurement`. | Read a depicted instrument or use a recorded value. Judge candidate reports against the stated measurement limitation, then give and justify an appropriately rounded value in units. For a reading of 2.367 kg with stated uncertainty ±0.02 kg, a report of 2.37 ± 0.02 kg communicates the supported precision. Include contexts where the display shows more digits than the measurement warrants. | `measurement-reporting-precision` | ＋ `measurement-reporting-limits` | ＋ `measurement-precision-choice` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | 0 | 0 |
| `implementationTodos` | 6 | 9 |
| `ontologyTodos` | 3 | n/a |
| `beyondScope` | 0 | n/a |
| `equivalentTargets` | 0 declarations | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

1. **Choosing and interpreting.** N-Q.A.1 has four display tasks. A learner can deduce an increment from the required range and interval count, interpret a supplied increment, choose a reference value for a comparison, or explain what a supplied reference value means. State the origin when asking for an increment and state the increment when asking about the origin. The two origin tasks share the P4 ontology package. [Display reference value proposal #107](https://github.com/christian-bick/edugraph-ontology/issues/107)
2. **Display scale and reference value.** `Scope.StepMagnitude` names the interval between consecutive values of a fixed-step sequence, which is what labeled ticks form. `3.MD.B.3` already uses its descendants for the increment of a scaled bar graph. The two scale competencies are therefore expressible today with `StepMagnitude`, the display Scope and `Area.CoordinateAxes` or `Area.FrequencyDistribution`. They name the parent Scope because a chosen increment such as 0.5 or 250 has no `StepsOf…` descendant. The remaining gap is narrower than the first draft assumed. In v0.39.0, `Area.Origin` denotes only the Cartesian point (0,0), and no descriptor names the value at which an axis or scale starts. A nonzero first visible tick can coexist with a meaningful zero outside the plotted range. Interpreting the point (0,0) alone would be a truncated subset of the origin competency, so it stays with the ontology TODO (`TSPEC-3`). `Area.MeasurementScale` distinguishes nominal, ordinal, interval and ratio data and does not describe a display.
3. **Definition of a model quantity.** `Area.StatisticalVariable` describes an attribute recorded for each observational unit. `Area.AlgebraicModeling` requires a symbolic model. Here the learner can define in words a measure another observer can reproduce (`TSPEC-6`). Open P1 covers five tasks across three domains. They cover defining a measure, idealizing an object, producing a feasible design, establishing an optimum and judging a strategy under uncertainty. `DescriptiveModelQuantityDefinition` was the original candidate Area. The ontology issue asks whether a shared or domain-specific Area is needed, or whether existing Areas plus `Ability.ConceptSpecification`, `Ability.RelevanceEvaluation` or a proposed `Ability.ModelFormulation` capture the learner’s choice. Supplying the crowding formula would remove that choice. Keep the ontology TODO pending the decision. [Modeling proposal #100](https://github.com/christian-bick/edugraph-ontology/issues/100)
4. **Reporting accuracy.** `Area.NumericApproximation` explicitly includes choosing a nearby value suited to the purpose or precision. `Area.DecimalPrecision` names what the learner decides: the place value of the last reported digit. Combined with `Ability.CorrectnessEvaluation` and the observed or provided measurement, they express the full task. The prompt must supply the instrument or collection limitation and require the learner to use it in choosing a report. Decimal rounding to a prescribed place alone elicits a different skill. The solution should distinguish the reporting increment from the physical uncertainty of the measurement.

### Implementation Design Decisions

#### Label Ownership

| Target family | Claim / dimension | Expected capability owner | Required artifact evidence |
|---|---|---|---|
| Unit-guided solution and formula units | `Area.UnitDimensionality` | `dimensioned-quantity-models` generator | Each physical quantity has a value or variable, unit, dimension and relation to the other quantities. The question and solution expose compatible terms, products, quotients or explicit changes of unit that matter to the answer. |
| Unit-guided solution | `Scope.MultiStep` | `dimensioned-quantity-models` generator | An intermediate result feeds a later operation. |
| Unit-guided solution | `Ability.ProcedureComposition`, `Ability.ProcedureExecution` | `quantity-unit-chain` leaf view | The prompt requires the learner to construct the ordered calculation and carry it out. The worked answer shows the intermediate and final values with units. |
| Formula units | `Scope.SymbolicAlgebraicRepresentation` | `formula-unit-assignment` and `formula-unit-meaning` leaf views | The displayed symbolic relationship and the roles of its symbols are necessary to complete the task. |
| Choose formula units | `Ability.Formalization` | `formula-unit-assignment` leaf view | The learner records a mutually consistent set of units against the symbols and any required conversion. |
| Interpret formula units | `Ability.Interpretation` | `formula-unit-meaning` leaf view | The learner explains the contextual meaning of the supplied unit convention and its effect on the formula's terms or result. |
| Display scale | `Scope.StepMagnitude`, with `Area.CoordinateAxes` and `Scope.CartesianCoordinateSystem` or `Area.FrequencyDistribution` and `Scope.BarGraph` | `quantitative-display-scales` generator | Supply the data range, reference value, interval count and readable increments for the choice task. For interpretation, supply the finished axis and its labeled ticks. The coordinate variant shows perpendicular scaled axes. The bar graph uses a scaled count axis. |
| Choose display scale | `Ability.LogicalInference` | `display-scale-choice` leaf view | Ask for the smallest allowed increment that spans the data on the available axis. Elicit the lower bound from the required range and interval count and the choice that follows from it. |
| Interpret display scale | `Ability.Interpretation` | `display-scale-interpretation` leaf view | The learner states what one interval is worth and explains what a marked position or an apparent difference represents (C2). |
| Measurement reporting | `Area.NumericApproximation`, `Area.DecimalPrecision` | `measurement-reporting-limits` generator | Supply a measured value, unit, limitation and defensible approximations under the stated reporting convention. Each candidate report ends at a stated decimal place. |
| Measurement reporting | `Scope.ObservedMeasurement` or `Scope.ProvidedMeasurement` | `measurement-precision-choice` leaf view | The learner must read the represented scale or instrument in the observed variant. The provided variant explicitly gives a recorded value. Both supply the limitation. |
| Measurement reporting | `Ability.CorrectnessEvaluation` | `measurement-precision-choice` leaf view | The learner selects a report whose digits are justified, identifies which limitation controls that choice and writes the quantity at the chosen precision. |

#### Expected Active Matches

None. Expect zero added and zero removed active pairs. Each proposed implementation permutation should have no genuine production path until its package is implemented.

#### Matching-Diff Review

1. Pass 2 verified the single bar-graph scale match on the v0.39.0 production catalog. The other eight implementation permutations returned zero pairs, including both displays for deducing the increment. The existing bar-graph response gives a category count. The planned scale-interpretation view must elicit the meaning of the interval.
2. `unit-dimension-relations#measure-unit-composition` supplies Grade 6 products and quotients of given dimensioned operands. Its binary operation and cancellation diagram cannot present a formula with selectable unit conventions or a learner-composed chain. `scientific-measurements#scientific-measurement-unit-selection` asks for a suitable measurement unit and scientific notation. Formula consistency concerns how units interact across the whole relationship.
3. The proposed generator owns linked quantities, dimensional relationships and unit conversion factors. Leaf views use the same mathematical relationships to ask distinct questions. This preserves the binary payload and consumers of `unit-dimension-relations`.
4. Compare the reporting target with existing rounding and scientific-magnitude estimation views. Here the reporting increment is the learner's decision, and the stated measurement limitation supplies the criterion. A view that prescribes a rounding place or only asks for order of magnitude cannot provide that evidence.
5. For `N-Q.A.1-interpret-display-scale`, `statistical-graphs#data-bar-graph-interpretation` matches the bar-graph conjunction because its fixed-step capabilities satisfy `Scope.StepMagnitude`. The live view asks only for the count of one category. The high-school task requires the learner to explain what an interval means and apply it to a marked position or a difference. Before activation, verify that every matched bar-graph profile elicits that explanation and that existing category-count tasks retain their behavior. Review `data-bar-graph`, `data-bar-graph-interpretation` and `coordinate-system#coordinate-system-specification` for rendering reuse (`IMPL-V9`).

#### Distinctness Review

- Choosing and interpreting formula units share the mathematical Area and symbolic Scope. The former elicits a consistent assignment, the latter an explanation of supplied units. Their Ability claims distinguish them.
- Review the unit-chain definition next to `6.RP.A.3d-unit-products-quotients` and the formula targets next to `8.EE.A.4-select-measurement-unit`. Overlap in mathematical vocabulary does not establish equivalence between the complete competencies.
- Compare the reporting task with Grade 8 magnitude estimation. The measurement limitation and judgment about a proposed report distinguish the task from computing an estimate at a prescribed precision.
- The scale rows are adjacent to the `3.MD.B.3` scaled graphs, to `6.EE.C.9-tabulate-and-graph-covariation` and to the graphing competency of A-CED.A.2, which draws a relation on labeled and scaled axes. Those targets draw or read data on a given scale. Here the increment itself is chosen or explained.
- The choose and interpret rows of the display scale share every label except the Ability, like the two formula-unit rows.
- These predictions require review against `target-distinctness.md` in Pass 2.

## Open Questions

None.
