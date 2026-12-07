import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {
    defineImplementationPackage,
    defineOntologyPackage,
    toImplementationTodos,
    toOntologyTodo
} from '../../lib/dataset-permutation-builder.ts';
import type {
    BeyondScopeEntry,
    CompetencyTarget,
    ImplementationTodo,
    OntologyTodo,
    TargetEquivalence
} from '../../types/ml-engine.ts';

// Quantities (N-Q)

const unitGuidedMultistepSolutionBuilder = new DatasetPermutationBuilder().addLabels([
    Area.UnitDimensionality,
    Scope.MultiStep,
    Ability.ProcedureComposition,
    Ability.ProcedureExecution
]);

const chooseFormulaUnitsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.UnitDimensionality,
    Scope.SymbolicAlgebraicRepresentation,
    Ability.Formalization
]);

const interpretFormulaUnitsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.UnitDimensionality,
    Scope.SymbolicAlgebraicRepresentation,
    Ability.Interpretation
]);

const chooseDisplayScaleBuilder = new DatasetPermutationBuilder().addLabels([
    Scope.StepMagnitude,
    Ability.LogicalInference
]).applyLabelVariants([
    [Area.CoordinateAxes, Scope.CartesianCoordinateSystem],
    [Area.FrequencyDistribution, Scope.BarGraph]
]);

const interpretDisplayScaleBuilder = new DatasetPermutationBuilder().addLabels([
    Scope.StepMagnitude,
    Ability.Interpretation
]).applyLabelVariants([
    [Area.CoordinateAxes, Scope.CartesianCoordinateSystem],
    [Area.FrequencyDistribution, Scope.BarGraph]
]);

const chooseMeasurementReportingPrecisionBuilder = new DatasetPermutationBuilder().addLabels([
    Area.NumericApproximation,
    Area.DecimalPrecision,
    Ability.CorrectnessEvaluation
]).applyLabelVariants([
    [Scope.ObservedMeasurement],
    [Scope.ProvidedMeasurement]
]);

const dimensionalReasoningWithQuantities = defineImplementationPackage({
    id: 'dimensional-reasoning-with-quantities',
    description:
        'Use unit relationships to compose multistep calculations and assign or interpret consistent'
        + ' units in a formula.',
    generators: [{module: 'dimensioned-quantity-models', strategy: 'new'}],
    views: [
        {module: 'quantity-unit-chain', strategy: 'new'},
        {module: 'formula-unit-assignment', strategy: 'new'},
        {module: 'formula-unit-meaning', strategy: 'new'}
    ]
});

const quantitativeDisplayScales = defineImplementationPackage({
    id: 'quantitative-display-scales',
    description:
        'Deduce a tick increment from the range and available intervals, or explain what a supplied'
        + ' scale means on a coordinate axis or bar graph.',
    generators: [{module: 'quantitative-display-scales', strategy: 'new'}],
    views: [
        {module: 'display-scale-choice', strategy: 'new'},
        {module: 'display-scale-interpretation', strategy: 'new'}
    ]
});

const measurementReportingPrecision = defineImplementationPackage({
    id: 'measurement-reporting-precision',
    description:
        'Select a defensible decimal precision from the limitations of an observed or recorded'
        + ' measurement.',
    generators: [{module: 'measurement-reporting-limits', strategy: 'new'}],
    views: [{module: 'measurement-precision-choice', strategy: 'new'}]
});

const quantitativeDisplayCalibration = defineOntologyPackage({
    id: 'quantitative-display-calibration',
    description:
        'Ontology issue #107 concerns the value at which a quantitative axis or scale begins and how its placement affects'
        + ' the interpretation of a display.',
    changes: [
        {dimension: 'Area', entities: ['DisplayReferenceValue']}
    ]
});

const descriptiveModelQuantities = defineOntologyPackage({
    id: 'descriptive-model-quantities',
    description:
        'Identify the Area and learner action for defining a reproducible measure suited to a purpose.'
        + ' Ontology issue #100 considers the original Area proposal and possible reuse of modeling'
        + ' Abilities.',
    changes: [
        {dimension: 'Area', entities: ['DescriptiveModelQuantityDefinition']},
        {dimension: 'Ability', entities: ['ModelFormulation']}
    ]
});

export const spec: CompetencyTarget[] = [];

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos(
        'N-Q.A.1-unit-guided-multistep-solution', unitGuidedMultistepSolutionBuilder, dimensionalReasoningWithQuantities,
        'Give quantities in context and the required output unit. Ask the learner to set up and carry'
        + ' out the chain. For example, combine area, coverage per liter and price per liter to find the'
        + ' total cost. The answer must show why each intermediate unit permits the next operation.'
    ),
    ...toImplementationTodos(
        'N-Q.A.1-choose-formula-units', chooseFormulaUnitsBuilder, dimensionalReasoningWithQuantities,
        'Supply the formula, meanings of the symbols and at least one unit constraint. Require a'
        + ' coherent assignment of units to the other symbols. For distance = rate × time, a rate in km/h'
        + ' and a distance in m require a conversion or a changed unit convention. Accept other consistent'
        + ' assignments when the givens permit them.'
    ),
    ...toImplementationTodos(
        'N-Q.A.1-interpret-formula-units', interpretFormulaUnitsBuilder, dimensionalReasoningWithQuantities,
        'Identify what a coefficient or variable measures and explain how the chosen input units give'
        + ' the stated output unit. In a fare formula, the learner can distinguish the fixed charge in'
        + ' dollars from the rate in dollars per kilometer and explain why the terms can be added.'
    ),
    ...toImplementationTodos(
        'N-Q.A.1-choose-display-scale', chooseDisplayScaleBuilder, quantitativeDisplayScales,
        'Give the data range, reference value, number of available equal intervals and a criterion for'
        + ' choosing readable ticks. Ask the learner to deduce a suitable increment and justify it. For'
        + ' example, to show values up to 54 from zero in six intervals, the increment must be at least 9.'
        + ' Of 5, 10 and 20, the smallest that fits is 10.'
    ),
    ...toImplementationTodos(
        'N-Q.A.1-interpret-display-scale', interpretDisplayScaleBuilder, quantitativeDisplayScales,
        'Show a display with labeled ticks. Read the value of one interval, then explain what a marked'
        + ' position or an apparent difference represents. Include the same data drawn with two different'
        + ' increments. Reading one category count alone supplies only part of the task.'
    ),
    ...toImplementationTodos(
        'N-Q.A.3-choose-measurement-reporting-precision', chooseMeasurementReportingPrecisionBuilder, measurementReportingPrecision,
        'Read a depicted instrument or use a recorded value. Judge candidate reports against the stated'
        + ' measurement limitation, then give and justify an appropriately rounded value in units. For a'
        + ' reading of 2.367 kg with stated uncertainty ±0.02 kg, a report of 2.37 ± 0.02 kg communicates'
        + ' the supported precision. Include contexts where the display shows more digits than the'
        + ' measurement warrants.'
    )
];

export const ontologyTodos: OntologyTodo[] = [
    toOntologyTodo(
        'N-Q.A.1', 'Choose the origin of a quantitative display', quantitativeDisplayCalibration,
        'Given data, a display purpose and a fixed increment, select and label a zero or nonzero'
        + ' reference value and justify its effect on the comparison.'
    ),
    toOntologyTodo(
        'N-Q.A.1', 'Interpret the origin of a quantitative display', quantitativeDisplayCalibration,
        'Read a supplied zero or nonzero reference value, then explain the meaning of a position or an'
        + ' apparent difference relative to that origin.'
    ),
    toOntologyTodo(
        'N-Q.A.2', 'Define quantities for a descriptive model', descriptiveModelQuantities,
        'Specify what to count or measure, its unit or reference population and the time interval or'
        + ' normalization that makes the measure reproducible for the stated purpose.'
    )
];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [];
