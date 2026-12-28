import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {
    defineImplementationPackage, defineOntologyPackage, toImplementationTodos, toOntologyTodo, toTargets
} from '../../lib/dataset-permutation-builder.ts';
import type {
    BeyondScopeEntry, CompetencyTarget, ImplementationTodo, OntologyTodo, TargetEquivalence
} from '../../types/ml-engine.ts';

// Primary 2022, Content. The source IDs remain stable across changes to the displayed IQB notation.
const wholeNumbersToMillion = [
    Scope.IntegerNumbers, Scope.Base10, Scope.NumbersWithoutNegatives, Scope.NumbersSmaller1000000
];

// 1.1.1 — Grouping preserves quantity. Moving a digit to another place changes its value.
const explainBundling = new DatasetPermutationBuilder()
    .addLabels([Area.PlaceValue, Scope.PhysicalNumbers, Scope.NumbersWithoutZero, Ability.ProcedureUnderstanding])
    .applyLabelVariants([
        [Scope.MultiplesOf10, Scope.NumbersSmaller10],
        [Area.IntegerRegrouping, Scope.MultiplesOf100, Scope.NumbersSmaller100]
    ]);

const adjacentPlaces = [
    Area.PlaceValue, Area.ProportionalScaling, Area.Multiplication, Area.Division, Scope.Base10, Scope.NumbersSmaller1000000
];
const deriveAdjacentValue = new DatasetPermutationBuilder()
    .addLabels([...adjacentPlaces, Ability.ConceptDerivation]);
const justifyPosition = new DatasetPermutationBuilder()
    .addLabels([...adjacentPlaces, Ability.ProcedureUnderstanding, Ability.TextualArticulation]);

// 1.1.2 — Single-number draws omit exact thresholds. The correspondence task includes 1,000,000.
const writeNumerals = new DatasetPermutationBuilder()
    .addLabels([Area.DigitNotation, Scope.ArabicNumerals, Scope.Base10, Ability.VisualArticulation])
    .applyLabelVariants([
        [Scope.NumbersLarger120, Scope.NumbersSmaller1000],
        [Scope.NumbersLarger1000, Scope.NumbersSmaller10000],
        [Scope.NumbersLarger10000, Scope.NumbersSmaller100000],
        [Scope.NumbersLarger100000, Scope.NumbersSmaller1000000]
    ]);

// Smaller examples give a slot for each nonzero addend. Larger examples use a place chart.
const expandedForm = new DatasetPermutationBuilder()
    .addLabels([Area.PlaceValue, Area.Sum, Scope.ArabicNumerals, Scope.Base10, Ability.Formalization])
    .applyLabelVariants([
        ...[Scope.NumbersSmaller120, Scope.NumbersSmaller1000].flatMap(bound =>
            [[bound, Scope.TwoOperands], [bound, Scope.ThreeOperands]]),
        [Scope.NumbersSmaller10000],
        [Scope.NumbersSmaller100000],
        [Scope.NumbersSmaller1000000]
    ]);

const linkForms = new DatasetPermutationBuilder().addLabels([
    Area.PlaceValue, Area.Sum, ...wholeNumbersToMillion, Scope.ArabicNumerals,
    Ability.ConceptDerivation, Ability.TextualArticulation
]);

// 1.1.3 — Ordering, identifying a neighbor and locating a point are separate actions.
const orderNumbers = new DatasetPermutationBuilder()
    .addLabels([Area.NumericOrder, ...wholeNumbersToMillion, Scope.ArabicNumerals, Ability.ProcedureExecution])
    .applyLabelVariants([[Scope.AscendingOrder], [Scope.DescendingOrder]]);

const findNeighbors = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumerationWithIntegers, ...wholeNumbersToMillion, Scope.StepsOf1,
        Scope.ArabicNumerals, Ability.ProcedureExecution
    ])
    .applyLabelVariants([[Area.Decrement, Scope.Before], [Area.Increment, Scope.After]]);

const locateNumber = new DatasetPermutationBuilder()
    .addLabels([Area.NumerationWithIntegers, ...wholeNumbersToMillion, Scope.Numberline, Ability.VisualArticulation]);

// 1.2.5 — Explain, appraise and repair calculation methods.
const explainPlacePartitions = new DatasetPermutationBuilder()
    .addLabels([Scope.TwoOperands, Scope.NumbersSmaller1000, Ability.ProcedureUnderstanding, Ability.TextualArticulation])
    .applyLabelVariants([[Area.AdditionPlaceValuePartitioning], [Area.SubtractionPlaceValuePartitioning]])
    .applyUpperRangeVariants({bands: [5, 10, 20, 100, 120, 1000]});

const wholeNumberOperands = [
    Scope.TwoOperands, Scope.IntegerNumbers, Scope.Base10, Scope.NumbersWithoutNegatives, Scope.ArabicNumerals
];
const arithmeticOperations = [[Area.Addition], [Area.Subtraction], [Area.Multiplication], [Area.Division]];

const explainFactorPartitions = new DatasetPermutationBuilder()
    .addLabels([...wholeNumberOperands, Ability.ProcedureUnderstanding, Ability.TextualArticulation])
    .applyLabelVariants([[Area.MultiplicationPartialProducts], [Area.DivisionDividendPartitioning]]);

const compareMethods = new DatasetPermutationBuilder()
    .addLabels([...wholeNumberOperands, Ability.ProcedureUnderstanding, Ability.ProcedureApplicability, Ability.TextualArticulation])
    .applyLabelVariants(arithmeticOperations);

const repairCalculation = new DatasetPermutationBuilder()
    .addLabels([
        ...wholeNumberOperands, Ability.ErrorDetection, Ability.ErrorEvaluation,
        Ability.ErrorResolution, Ability.TextualArticulation
    ])
    .applyLabelVariants(arithmeticOperations);

// 1.2.7 — Written algorithms. The learner action varies independently of the operation.
const writtenAlgorithm = (...abilities: Ability[]) => new DatasetPermutationBuilder()
    .addLabels([...wholeNumberOperands, Scope.NumbersSmaller1000000, ...abilities])
    .applyLabelVariants([
        [Area.AdditionStandardAlgorithm], [Area.SubtractionStandardAlgorithm], [Area.MultiplicationStandardAlgorithm]
    ]);
const executeWritten = writtenAlgorithm(Ability.ProcedureExecution);
const explainWritten = writtenAlgorithm(Ability.ProcedureUnderstanding, Ability.TextualArticulation);
const chooseWritten = writtenAlgorithm(Ability.ProcedureApplicability);

// 2.1.2 and 2.2.3 — Each unit pair determines its own conversion factor and quantity kind.
const unitPairs = [
    [Area.UnitMagnitudeScaling, Scope.KilometerScale, Scope.MeterScale],
    [Area.UnitMagnitudeScaling, Scope.MeterScale, Scope.CentimeterScale],
    [Area.UnitMagnitudeScaling, Scope.KilogramScale, Scope.GramScale],
    [Area.UnitMagnitudeScaling, Scope.VolumeMeasurement, Scope.LiquidVolumes, Scope.LiterScale, Scope.MilliliterScale],
    [Area.UnitFactorScaling, Scope.HourIntervals, Scope.MinuteIntervals],
    [Area.UnitFactorScaling, Scope.MinuteIntervals, Scope.SecondIntervals]
];
const deriveUnitRelations = new DatasetPermutationBuilder()
    .addLabels([Area.UnitScaleRelation, Ability.ConceptDerivation])
    .applyLabelVariants(unitPairs);
const deriveMoneyRelation = new DatasetPermutationBuilder().addLabels([
    Area.UnitScaleRelation, Scope.Euro, Scope.MajorDenomination, Scope.HundredthDenomination, Ability.ConceptDerivation
]);
const convertMeasures = new DatasetPermutationBuilder()
    .addLabels([Ability.ProcedureExecution])
    .applyLabelVariants(unitPairs)
    .applyLabelVariants([[Scope.IntegerNumbers], [Scope.DecimalNumbers]]);

// 3.1.2 — Recognize a rule, express it in words or apply a given rule.
const numberPattern = (area: Area, ability: Ability) => new DatasetPermutationBuilder()
    .addLabels([area, Scope.ArabicNumerals, Scope.Base10, ability])
    .applyLabelVariants([[Area.Addition], [Area.Multiplication]]);
const recognizeNumberRule = numberPattern(Area.GenerativeRuleRecognition, Ability.ConceptClassification);
const describeNumberRule = numberPattern(Area.GenerativeRuleRecognition, Ability.TextualArticulation);
const extendNumbers = numberPattern(Area.PatternGeneration, Ability.ProcedureExecution);

const recognizeShapeRule = new DatasetPermutationBuilder()
    .addLabels([Area.GenerativeRuleRecognition, Scope.VisualGeometry, Ability.ConceptClassification]);
const describeShapeRule = new DatasetPermutationBuilder()
    .addLabels([Area.GenerativeRuleRecognition, Scope.VisualGeometry, Ability.TextualArticulation]);
const extendShapes = new DatasetPermutationBuilder()
    .addLabels([Area.PatternGeneration, Scope.VisualGeometry, Ability.VisualArticulation]);

// 5.2.1 and 5.2.2 — Possibility follows from the sample space. Estimates draw on observations.
const nameEventChance = new DatasetPermutationBuilder().addLabels([
    Area.RandomExperiment, Area.SampleSpace, Area.ProbabilityEvent, Ability.ConceptClassification, Ability.ActiveVocabulary
]);
const observedChances = [
    Area.RandomExperiment, Area.RelativeFrequency, Area.ParameterEstimation,
    Scope.ObservedDataEvidence, Ability.InductiveReasoning
];
const estimateFromObservations = new DatasetPermutationBuilder().addLabels(observedChances);
const compareFromObservations = new DatasetPermutationBuilder().addLabels([...observedChances, Area.NumericOrder]);

export const spec: CompetencyTarget[] = [
    ...toTargets('KMK.P22.i1.f5x-explain-bundling', explainBundling,
        'Explain why exchanging ten ones for a ten or ten tens for a hundred preserves the quantity.'),
    ...toTargets('KMK.P22.i1.f5x-adjacent-place-scaling', deriveAdjacentValue,
        'Derive the value of the same digit in an adjacent place using the factor of ten.'),
    ...toTargets('KMK.P22.i1.b2r-write-numerals', writeNumerals,
        'Write the indicated whole number in digits, including zeros in empty places.'),
    ...toTargets('KMK.P22.i1.b2r-expanded-form', expandedForm,
        'Express a whole number as the sum of its nonzero place values.'),
    ...toTargets('KMK.P22.i1.g5g-explain-place-partitions', explainPlacePartitions,
        'Explain how the places combine or separate and why an exchange is needed or can be omitted.'),
    ...toTargets('KMK.P22.i1.c7u-execute-written', executeWritten,
        'Carry out a written algorithm with aligned digits, exchanges or shifted partial products.'),
    ...toTargets('KMK.P22.i1.v2g-unit-relations', deriveUnitRelations,
        'Use an equality between measures to derive the value of one larger unit in smaller units.'),
    ...toTargets('KMK.P22.i1.f3r-convert-measures', convertMeasures,
        'Convert an integer or decimal measure to another unit while preserving the quantity.'),
    ...toTargets('KMK.P22.i1.u6f-recognize-number-rule', recognizeNumberRule,
        'Identify the constant change along a row of an addition or multiplication table.'),
    ...toTargets('KMK.P22.i1.u6f-extend-numbers', extendNumbers,
        'Apply a stated additive or multiplicative rule to find a missing term.'),
    ...toTargets('KMK.P22.i1.u6f-extend-shapes', extendShapes,
        'Draw the next figures using the given growth or rotation rule.')
];

const adjacentPlaceExplanation = defineImplementationPackage({
    id: 'adjacent-place-explanation',
    description: 'Ask why an adjacent place represents ten times as much for the same digit.',
    generators: [{module: 'place-value-scaling', strategy: 'reuse'}],
    views: [{module: 'place-value-scaling-explanation', strategy: 'new'}]
});

const wholeNumberRepresentationLinks = defineImplementationPackage({
    id: 'whole-number-representation-links',
    description: 'Connect numerals, place charts and sums through one million, including regrouped sums at the endpoint.',
    generators: [{module: 'whole-number-representations', strategy: 'new'}],
    views: [{module: 'place-value-representation-explanation', strategy: 'new'}]
});

const wholeNumberOrder = defineImplementationPackage({
    id: 'whole-number-order',
    description: 'Extend list ordering and its layout to whole numbers through one million.',
    generators: [{module: 'ordering', strategy: 'expand'}],
    views: [{module: 'numbers-order', strategy: 'expand'}]
});

const wholeNumberNeighbors = defineImplementationPackage({
    id: 'whole-number-neighbors',
    description: 'Support neighbors from zero through one million, including transitions across powers of ten.',
    generators: [{module: 'counting-inc-dec', strategy: 'expand'}],
    views: [{module: 'counting-inc-dec', strategy: 'expand'}]
});

const wholeNumberLocation = defineImplementationPackage({
    id: 'whole-number-location',
    description: 'Supply scaled intervals with exact ticks for placing whole numbers through one million.',
    generators: [{module: 'whole-number-interval', strategy: 'new'}],
    views: [{module: 'numbers-locate-whole', strategy: 'new'}]
});

const distributiveCalculationExplanations = defineImplementationPackage({
    id: 'distributive-calculation-explanations',
    description: 'Elicit explanations of partial products and division by partitioning the dividend into divisible parts.',
    generators: [
        {module: 'multi-digit-multiplication', strategy: 'reuse'},
        {module: 'dividend-partitioning', strategy: 'new'}
    ],
    views: [
        {module: 'operations-partial-products-explanation', strategy: 'new'},
        {module: 'operations-dividend-partition-explanation', strategy: 'new'}
    ]
});

const arithmeticMethodComparison = defineImplementationPackage({
    id: 'arithmetic-method-comparison',
    description: 'Show two valid methods for a calculation and ask which suits its operands.',
    generators: [{module: 'arithmetic-method-pairs', strategy: 'new'}],
    views: [{module: 'operations-method-comparison', strategy: 'new'}]
});

const arithmeticErrorRepair = defineImplementationPackage({
    id: 'arithmetic-error-repair',
    description: 'Present a plausible arithmetic error and its consequences without revealing the first fault.',
    generators: [{module: 'arithmetic-error-traces', strategy: 'new'}],
    views: [{module: 'operations-error-repair', strategy: 'new'}]
});

const writtenAlgorithmExplanations = defineImplementationPackage({
    id: 'written-algorithm-explanations',
    description: 'Use worked columns to elicit a written explanation of each algorithm.',
    generators: [
        {module: 'standard-algorithm-add-subtract', strategy: 'reuse'},
        {module: 'standard-algorithm-multiplication', strategy: 'reuse'}
    ],
    views: [
        {module: 'operations-standard-algorithm-explanation', strategy: 'new'},
        {module: 'operations-multiplication-standard-algorithm-explanation', strategy: 'new'}
    ]
});

const writtenAlgorithmApplicability = defineImplementationPackage({
    id: 'written-algorithm-applicability',
    description: 'Contrast calculations suited to written methods with calculations that admit efficient shortcuts.',
    generators: [{module: 'written-algorithm-choice', strategy: 'new'}],
    views: [{module: 'operations-written-algorithm-choice', strategy: 'new'}]
});

const currencyDenominationRelation = defineImplementationPackage({
    id: 'currency-denomination-relation',
    description: 'Extend unit equalities to major and minor denominations in the same currency.',
    generators: [{module: 'measurement-unit-equivalence', strategy: 'expand'}],
    views: [{module: 'measure-conversion-derivation', strategy: 'expand'}]
});

const arithmeticPatternRuleDescription = defineImplementationPackage({
    id: 'arithmetic-pattern-rule-description',
    description: 'Withhold the generating rule and ask learners to express it in words.',
    generators: [{module: 'arithmetic-patterns', strategy: 'reuse'}],
    views: [{module: 'operations-pattern-rule-description', strategy: 'new'}]
});

const geometricPatternRules = defineImplementationPackage({
    id: 'geometric-pattern-rules',
    description: 'Show a sequence of growing or rotating figures without disclosing its rule.',
    generators: [{module: 'shape-patterns', strategy: 'expand'}],
    views: [
        {module: 'shape-pattern-rule-choice', strategy: 'new'},
        {module: 'shape-pattern-rule-description', strategy: 'new'}
    ]
});

const qualitativeEventVocabulary = defineImplementationPackage({
    id: 'qualitative-event-vocabulary',
    description: 'Represent events covering all, some or none of the possible outcomes of a simple experiment.',
    generators: [{module: 'chance-likelihood', strategy: 'expand'}],
    views: [{module: 'event-chance-vocabulary', strategy: 'new'}]
});

const observedEventChances = defineImplementationPackage({
    id: 'observed-event-chances',
    description: 'Use recorded trials to estimate and compare chances on a common trial count.',
    generators: [{module: 'chance-frequency-estimate', strategy: 'reuse'}],
    views: [
        {module: 'observed-chance-estimate', strategy: 'new'},
        {module: 'observed-chance-comparison', strategy: 'new'}
    ]
});

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos('KMK.P22.i1.f5x-justify-position', justifyPosition, adjacentPlaceExplanation,
        'Explain in words how grouping by tens accounts for the multiplication and division equations.'),
    ...toImplementationTodos('KMK.P22.i1.b2r-link-forms', linkForms, wholeNumberRepresentationLinks,
        'Explain the contribution of every digit, including zeros. Include 999,999 + 1 = 1,000,000.'),
    ...toImplementationTodos('KMK.P22.i1.t7v-order', orderNumbers, wholeNumberOrder,
        'Order distinct numerals in the specified direction, including close values and different digit lengths.'),
    ...toImplementationTodos('KMK.P22.i1.t7v-neighbors', findNeighbors, wholeNumberNeighbors,
        'Give the immediate predecessor or successor. At either endpoint request only the direction that stays in range.'),
    ...toImplementationTodos('KMK.P22.i1.t7v-locate', locateNumber, wholeNumberLocation,
        'Mark the named value on an oriented, labelled number line. Include the upper endpoint.'),
    ...toImplementationTodos('KMK.P22.i1.g5g-explain-factor-partitions', explainFactorPartitions, distributiveCalculationExplanations,
        'Explain why recombining the partial products or exact partial quotients gives the original result.'),
    ...toImplementationTodos('KMK.P22.i1.g5g-compare-methods', compareMethods, arithmeticMethodComparison,
        'Explain both approaches, compare their effort or risk of error and justify a choice.'),
    ...toImplementationTodos('KMK.P22.i1.g5g-repair-calculation', repairCalculation, arithmeticErrorRepair,
        'Find the first incorrect step, explain the cause, correct the affected work and verify the result.'),
    ...toImplementationTodos('KMK.P22.i1.c7u-explain-written', explainWritten, writtenAlgorithmExplanations,
        'Explain the order of steps, place alignment, exchanges or shifts and how they preserve value.'),
    ...toImplementationTodos('KMK.P22.i1.c7u-choose-written', chooseWritten, writtenAlgorithmApplicability,
        'Choose when to use a written algorithm under a stated criterion. Give the rationale in the solution.'),
    ...toImplementationTodos('KMK.P22.i1.v2g-money-relation', deriveMoneyRelation, currencyDenominationRelation,
        'Infer the number of cents in one euro from an equality such as 3 euros = 300 cents.'),
    ...toImplementationTodos('KMK.P22.i1.u6f-describe-number-rule', describeNumberRule, arithmeticPatternRuleDescription,
        'State an additive or multiplicative rule that explains every transition in the displayed sequence.'),
    ...toImplementationTodos('KMK.P22.i1.u6f-recognize-shape-rule', recognizeShapeRule, geometricPatternRules,
        'Choose the transformation that accounts for all visible transitions between figures.'),
    ...toImplementationTodos('KMK.P22.i1.u6f-describe-shape-rule', describeShapeRule, geometricPatternRules,
        'Describe what stays the same and what changes so another person could reproduce the figures.'),
    ...toImplementationTodos('KMK.P22.i1.q4q-name-event-chance', nameEventChance, qualitativeEventVocabulary,
        'Use the terms “certain”, “possible but not certain” and “impossible” to classify the events.'),
    ...toImplementationTodos('KMK.P22.i1.c5f-estimate-from-observations', estimateFromObservations, observedEventChances,
        'Use observed counts to estimate how often the event might occur in another batch of the same size.'),
    ...toImplementationTodos('KMK.P22.i1.c5f-compare-from-observations', compareFromObservations, observedEventChances,
        'Order the estimated chances of events using the same trial log and allow ties.')
];

const standardUnitIdentification = defineOntologyPackage({
    id: 'standard-unit-identification',
    description: 'Distinguish identifying a standard unit for a kind of quantity from deriving a unit relationship.',
    changes: [{dimension: 'Area', entities: ['StandardUnitIdentification']}]
});

const mixedUnitMeasureNotation = defineOntologyPackage({
    id: 'mixed-unit-measure-notation',
    description: 'Specialize ConversionRepresentation for measures combining whole larger units with a smaller-unit remainder.',
    changes: [{dimension: 'Scope', entities: ['MixedUnitNotation']}]
});

export const ontologyTodos: OntologyTodo[] = [
    toOntologyTodo('KMK.P22.i1.v2g', 'Identify standard units', standardUnitIdentification,
        'Associate units with monetary value, length, duration, capacity or mass without a supplied conversion.'),
    toOntologyTodo('KMK.P22.i1.f3r', 'Express a measure in mixed units', mixedUnitMeasureNotation,
        'Relate a decimal measure and its single-unit equivalent to a mixed measure, such as 2.5 km = 2,500 m = 2 km 500 m.')
];

export const beyondScope: BeyondScopeEntry[] = [
    {
        standardId: 'KMK.P22.i1.c7u',
        title: 'Fluency in written algorithms',
        description: 'Static exercises cannot establish speed, effort or sustained fluency over repeated attempts.'
    }
];

export const equivalentTargets: TargetEquivalence[] = [];
