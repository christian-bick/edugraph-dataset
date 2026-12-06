# CCSS High School N-Q Target-Spec Plan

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
| `N-Q.A.1` Choose the scale and origin of a quantitative display | `quantitative-display-calibration` | Propose Area `QuantitativeDisplayCalibration` in the mathematics of graphical representation. Given data, available space and a comparison to communicate, select and label a reference value and tick increment. Justify those choices for the display's intended use. |
| `N-Q.A.1` Interpret the scale and origin of a quantitative display | `quantitative-display-calibration` | Reuse the same Area. Read the value of an interval and the reference point, then explain what a position or an apparent difference means. Include elapsed-time origins and data displays with an explicitly labeled nonzero axis start. |
| `N-Q.A.2` Define quantities for a descriptive model | `descriptive-model-quantities` | Propose Area `DescriptiveModelQuantityDefinition` in quantitative modeling. For a stated purpose, specify what is counted or measured, its unit or reference population and any interval or normalization that makes comparisons meaningful. A crowding comparison, for example, needs an operational definition such as passengers per usable square meter during a specified period. |

### Proposed Implementation TODOs

A bare module id means reuse, △ means expand and ＋ means new. New module ids are provisional.

| Leaf / competency | Proposed labels and dimensions | Evidence required from a future artifact | Implementation TODO | Generator | View |
|---|---|---|---|---|---|
| `N-Q.A.1-unit-guided-multistep-solution` Solve a multistep problem using units to choose and check the steps | Fixed `Area.UnitDimensionality`, `Scope.MultiStep`, `Ability.ProcedureComposition`, `Ability.ProcedureExecution` | Give quantities in context and the required output unit. Ask the learner to set up and carry out the chain. For example, combine area, coverage per liter and price per liter to find the total cost. The answer must show why each intermediate unit permits the next operation. | `dimensional-reasoning-with-quantities` | ＋ `dimensioned-quantity-models` | ＋ `quantity-unit-chain` |
| `N-Q.A.1-choose-formula-units` Assign consistent units to the quantities in a formula | Fixed `Area.UnitDimensionality`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.Formalization` | Supply the formula, meanings of the symbols and at least one unit constraint. Require a coherent assignment of units to the other symbols. For distance = rate × time, a rate in km/h and a distance in m require a conversion or a changed unit convention. Accept other consistent assignments when the givens permit them. | `dimensional-reasoning-with-quantities` | ＋ `dimensioned-quantity-models` | ＋ `formula-unit-assignment` |
| `N-Q.A.1-interpret-formula-units` Interpret units in a given formula | Fixed `Area.UnitDimensionality`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.Interpretation` | Identify what a coefficient or variable measures and explain how the chosen input units give the stated output unit. In a fare formula, the learner can distinguish the fixed charge in dollars from the rate in dollars per kilometer and explain why the terms can be added. | `dimensional-reasoning-with-quantities` | ＋ `dimensioned-quantity-models` | ＋ `formula-unit-meaning` |
| `N-Q.A.3-choose-measurement-reporting-precision` Choose a defensible level of accuracy when reporting a measured quantity | Fixed `Area.NumericApproximation`, `Ability.CorrectnessEvaluation`. Vary the source of the reading between `Scope.ObservedMeasurement` and `Scope.ProvidedMeasurement`. | Read a depicted instrument or use a recorded value. Judge candidate reports against the stated measurement limitation, then give and justify an appropriately rounded value in units. For a reading of 2.367 kg with stated uncertainty ±0.02 kg, a report of 2.37 ± 0.02 kg communicates the supported precision. Include contexts where the display shows more digits than the measurement warrants. | `measurement-reporting-precision` | ＋ `measurement-reporting-limits` | ＋ `measurement-precision-choice` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | 0 | 0 |
| `implementationTodos` | 4 | 5 |
| `ontologyTodos` | 3 | n/a |
| `beyondScope` | 0 | n/a |
| `equivalentTargets` | 0 declarations | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

1. **Choosing and interpreting.** A learner can explain a supplied unit convention while still needing practice choosing one. The same distinction applies to choosing and reading a graphical calibration. Scale and origin stay together within each display action. They jointly determine which data values a position represents.
2. **Display calibration.** In v0.39.0, `Area.Origin` denotes the Cartesian point (0,0), `Area.CoordinateAxes` describes perpendicular number lines, and `Area.MeasurementScale` distinguishes nominal, ordinal, interval and ratio data. `Scope.CartesianCoordinateSystem` describes a representation with a defined origin and scale. The competency asks how the learner calibrates a display or interprets the effect of a calibration across graphs and other data displays. A nonzero first visible tick can coexist with a meaningful zero outside the plotted range.
3. **Definition of a model quantity.** `Area.StatisticalVariable` describes an attribute recorded for each observational unit. `Area.AlgebraicModeling` calls for constructing a symbolic model. The leaf can be satisfied by defining a useful derived measure in words, before any equation is built or observations are collected. A solution must specify what another person would measure or compute.
4. **Reporting accuracy.** `Area.NumericApproximation` explicitly includes choosing a nearby value suited to the purpose or precision. Combined with `Ability.CorrectnessEvaluation` and the observed or provided measurement, it expresses the full task. The prompt must supply the instrument or collection limitation and require the learner to use it in choosing a report. Decimal rounding to a prescribed place alone elicits a different skill. The solution should distinguish the reporting increment from the physical uncertainty of the measurement.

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
| Measurement reporting | `Area.NumericApproximation` | `measurement-reporting-limits` generator | Supply a measured value, unit, limitation and defensible approximations under the stated reporting convention. |
| Measurement reporting | `Scope.ObservedMeasurement` or `Scope.ProvidedMeasurement` | `measurement-precision-choice` leaf view | The learner must read the represented scale or instrument in the observed variant. The provided variant explicitly gives a recorded value. Both supply the limitation. |
| Measurement reporting | `Ability.CorrectnessEvaluation` | `measurement-precision-choice` leaf view | The learner selects a report whose digits are justified, identifies which limitation controls that choice and writes the quantity at the chosen precision. |

#### Expected Active Matches

None. Expect zero added and zero removed active pairs. Each proposed implementation permutation should have no genuine production path until its package is implemented.

#### Matching-Diff Review

1. The production matcher found no pair for any proposed conjunction against the pinned catalog. All their labels passed the catalog's eligibility check. Recheck the new prefixes and preserve existing pair memberships in Pass 2.
2. `unit-dimension-relations#measure-unit-composition` supplies Grade 6 products and quotients of given dimensioned operands. Its binary operation and cancellation diagram cannot present a formula with selectable unit conventions or a learner-composed chain. `scientific-measurements#scientific-measurement-unit-selection` asks for a suitable measurement unit and scientific notation. Formula consistency concerns how units interact across the whole relationship.
3. The proposed generator owns linked quantities, dimensional relationships and unit conversion factors. Leaf views use the same mathematical relationships to ask distinct questions. This preserves the binary payload and consumers of `unit-dimension-relations`.
4. Compare the reporting target with existing rounding and scientific-magnitude estimation views. Here the reporting increment is the learner's decision, and the stated measurement limitation supplies the criterion. A view that prescribes a rounding place or only asks for order of magnitude cannot provide that evidence.

#### Distinctness Review

- Choosing and interpreting formula units share the mathematical Area and symbolic Scope. The former elicits a consistent assignment, the latter an explanation of supplied units. Their Ability claims distinguish them.
- Review the unit-chain definition next to `6.RP.A.3d-unit-products-quotients` and the formula targets next to `8.EE.A.4-select-measurement-unit`. Overlap in mathematical vocabulary does not establish equivalence between the complete competencies.
- Compare the reporting task with Grade 8 magnitude estimation. The measurement limitation and judgment about a proposed report distinguish the task from computing an estimate at a prescribed precision.
- These predictions require review against `target-distinctness.md` in Pass 2.

## Open Questions

None.
