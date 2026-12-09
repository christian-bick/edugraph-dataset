import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {toTargets} from '../../lib/dataset-permutation-builder.ts';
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

const chooseDisplayReferenceBuilder = new DatasetPermutationBuilder().addLabels([
    Area.DisplayReferenceValue,
    Ability.Evaluation
]).applyLabelVariants([
    [Area.CoordinateAxes, Scope.CartesianCoordinateSystem],
    [Area.FrequencyDistribution, Scope.BarGraph]
]);

const interpretDisplayReferenceBuilder = new DatasetPermutationBuilder().addLabels([
    Area.DisplayReferenceValue,
    Ability.Interpretation
]).applyLabelVariants([
    [Area.CoordinateAxes, Scope.CartesianCoordinateSystem],
    [Area.FrequencyDistribution, Scope.BarGraph]
]);

const defineModelQuantityBuilder = new DatasetPermutationBuilder().addLabels([
    Area.OperationalQuantityDefinition,
    Ability.ConceptSpecification,
    Ability.RelevanceEvaluation
]).applyLabelVariants([
    [],
    [Area.RatioAntecedentInterpretation, Area.RatioConsequentInterpretation],
    [Area.UnitDimensionality]
]);

const chooseMeasurementReportingPrecisionBuilder = new DatasetPermutationBuilder().addLabels([
    Area.NumericApproximation,
    Area.DecimalPrecision,
    Ability.CorrectnessEvaluation
]).applyLabelVariants([
    [Scope.ObservedMeasurement],
    [Scope.ProvidedMeasurement]
]);

export const spec: CompetencyTarget[] = [
    ...toTargets(
        'N-Q.A.1-unit-guided-multistep-solution', unitGuidedMultistepSolutionBuilder,
        'Give quantities in context and the required output unit. Ask the learner to set up and carry'
        + ' out the chain. For example, combine area, coverage per liter and price per liter to find the'
        + ' total cost. The answer must show why each intermediate unit permits the next operation.'
    ),
    ...toTargets(
        'N-Q.A.1-choose-formula-units', chooseFormulaUnitsBuilder,
        'Supply the formula, meanings of the symbols and at least one unit constraint. Require a'
        + ' coherent assignment of units to the other symbols. For distance = rate × time, a rate in km/h'
        + ' and a distance in m require a conversion or a changed unit convention. Accept other consistent'
        + ' assignments when the givens permit them.'
    ),
    ...toTargets(
        'N-Q.A.1-interpret-formula-units', interpretFormulaUnitsBuilder,
        'Identify what a coefficient or variable measures and explain how the chosen input units give'
        + ' the stated output unit. In a fare formula, the learner can distinguish the fixed charge in'
        + ' dollars from the rate in dollars per kilometer and explain why the terms can be added.'
    ),
    ...toTargets(
        'N-Q.A.1-choose-display-reference-value', chooseDisplayReferenceBuilder,
        'Given the data, comparison goal and tick increment, choose and label a reference value.'
        + ' Explain how it supports the comparison. Include a zero baseline for comparing bar lengths'
        + ' and a nonzero reference for showing change from a named point in time.'
    ),
    ...toTargets(
        'N-Q.A.1-interpret-display-reference-value', interpretDisplayReferenceBuilder,
        'Read the stated reference value and fixed tick spacing. Explain the offset of a marked value'
        + ' from that baseline and how a different baseline would affect the visual comparison.'
    ),
    ...toTargets(
        'N-Q.A.2-define-model-quantity', defineModelQuantityBuilder,
        'Choose observations relevant to a stated purpose and define a measure that another observer'
        + ' could reproduce. Specify what counts, the observation period and any denominator. A crowding'
        + ' measure can use an observed passenger count or a rate per usable floor area. For a ratio,'
        + ' explain each quantity and what one unit of the ratio means. For a dimensional task, derive'
        + ' the units of the chosen measure from its component quantities.'
    ),
    ...toTargets(
        'N-Q.A.3-choose-measurement-reporting-precision', chooseMeasurementReportingPrecisionBuilder,
        'Read a depicted instrument or use a recorded value. Judge candidate reports against the stated'
        + ' measurement limitation, then give and justify an appropriately rounded value in units. For a'
        + ' reading of 2.367 kg with stated uncertainty ±0.02 kg, a report of 2.37 ± 0.02 kg communicates'
        + ' the supported precision. Include contexts where the display shows more digits than the'
        + ' measurement warrants.'
    ),
    ...toTargets(
        'N-Q.A.1-choose-display-scale', chooseDisplayScaleBuilder,
        'Give the data range, reference value, number of available equal intervals and a criterion for'
        + ' choosing readable ticks. Ask the learner to deduce a suitable increment and justify it. For'
        + ' example, to show values up to 54 from zero in six intervals, the increment must be at least 9.'
        + ' Of 5, 10 and 20, the smallest that fits is 10.'
    ),
    ...toTargets(
        'N-Q.A.1-interpret-display-scale', interpretDisplayScaleBuilder,
        'Show a display with labeled ticks. Read the value of one interval, then explain what a marked'
        + ' position or an apparent difference represents. Include the same data drawn with two different'
        + ' increments. Reading one category count alone supplies only part of the task.'
    )
];

export const implementationTodos: ImplementationTodo[] = [

];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [];
