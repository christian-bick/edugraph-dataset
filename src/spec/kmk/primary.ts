import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {
    defineImplementationPackage, defineOntologyPackage, toImplementationTodos, toOntologyTodo, toTargets
} from '../../lib/dataset-permutation-builder.ts';
import type {
    BeyondScopeEntry, CompetencyTarget, ImplementationTodo, OntologyTodo, TargetEquivalence
} from '../../types/ml-engine.ts';

// Primary 2022, Content. The source IDs remain stable across changes to the displayed IQB notation.

// Number and operations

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

const arithmeticNumerals = [Scope.ArabicNumerals, Scope.Base10, Scope.NumbersWithoutNegatives];
const arithmeticPositive = [...arithmeticNumerals, Scope.NumbersWithoutZero];
const arithmeticOperands = [...arithmeticNumerals, Scope.IntegerNumbers, Scope.TwoOperands];
const arithmeticOperations = [Area.Addition, Area.Subtraction, Area.Multiplication, Area.Division];
const arithmeticSingleOperations = arithmeticOperations.map(operation => [operation]);
const additionFactBounds = [Scope.NumbersSmaller5, Scope.NumbersSmaller10, Scope.NumbersSmaller20];
const arithmeticFactBounds = [...additionFactBounds, Scope.NumbersSmaller100];

// 1.2.1 — A quotient can count either the groups or the objects in each group.
const arithmeticEqualGroups = () => new DatasetPermutationBuilder()
    .addLabels([...arithmeticPositive, Scope.TwoOperands, Scope.EqualShares, Ability.Interpretation])
    .applyLabelVariants([[Scope.PhysicalNumbers], [Scope.NumberArray]])
    .applyUpperRangeVariants({through: 100});
const interpretProducts = arithmeticEqualGroups().addLabels([Area.Multiplication, Area.GroupRecognition]);
const interpretQuotients = arithmeticEqualGroups().applyLabelVariants([[Area.PartitiveDivision], [Area.QuotativeDivision]]);
const interpretAdditiveModels = new DatasetPermutationBuilder()
    .addLabels([...arithmeticOperands, Scope.PhysicalNumbers, Ability.Interpretation, Ability.TextualArticulation])
    .applyLabelVariants([[Area.Addition], [Area.Subtraction]]);

const useInverseRelationships = new DatasetPermutationBuilder()
    .addLabels([...arithmeticPositive, Scope.TwoOperands, Ability.ProcedureUnderstanding])
    .applyLabelVariants([
        ...[Scope.NumbersSmaller20, Scope.NumbersSmaller100, Scope.NumbersSmaller120, Scope.NumbersSmaller1000]
            .map(bound => [Area.SubtractionThinkAddition, bound]),
        ...arithmeticFactBounds.map(bound => [Area.DivisionKnownFactDerivation, Area.Equation, Ability.ProcedureInversion, bound])
    ]);

// 1.2.2 — Partitions and inverse facts supply observable evidence of the number relationships.
const decompose = new DatasetPermutationBuilder()
    .addLabels([
        ...arithmeticPositive, Area.Addition, Area.PartitionOfCollections, Scope.PhysicalNumbers,
        Ability.ProcedureUnderstanding
    ])
    .applyUpperRangeVariants({through: 10});
const recoverQuotients = new DatasetPermutationBuilder()
    .addLabels([...arithmeticPositive, Area.DivisionKnownFactDerivation, Scope.TwoOperands, Ability.ProcedureUnderstanding])
    .applyUpperRangeVariants({through: 100});
const recoverDifferences = new DatasetPermutationBuilder().addLabels([
    ...arithmeticOperands, Area.SubtractionThinkAddition, Area.Equation, Scope.NumbersSmaller20, Ability.ProcedureInversion
]);

// 1.2.3 and 1.2.4 — Transfer a fact by place value or adapt a strategy to the operands.
const transferFacts = new DatasetPermutationBuilder()
    .addLabels([
        ...arithmeticOperands, Area.PlaceValue, Scope.NumbersSmaller1000000,
        Ability.AnalogicalReasoning, Ability.ProcedureExecution
    ])
    .applyLabelVariants(arithmeticSingleOperations);
const adaptStrategies = new DatasetPermutationBuilder()
    .addLabels([...arithmeticOperands, Ability.ProcedureApplicability, Ability.ProcedureComposition, Ability.ProcedureExecution])
    .applyLabelVariants(arithmeticSingleOperations);

// 1.2.5 — Explain, appraise and repair calculation methods.
const explainPlacePartitions = new DatasetPermutationBuilder()
    .addLabels([Scope.TwoOperands, Scope.NumbersSmaller1000, Ability.ProcedureUnderstanding, Ability.TextualArticulation])
    .applyLabelVariants([[Area.AdditionPlaceValuePartitioning], [Area.SubtractionPlaceValuePartitioning]])
    .applyUpperRangeVariants({bands: [5, 10, 20, 100, 120, 1000]});

const wholeNumberOperands = [
    Scope.TwoOperands, Scope.IntegerNumbers, Scope.Base10, Scope.NumbersWithoutNegatives, Scope.ArabicNumerals
];

const explainFactorPartitions = new DatasetPermutationBuilder()
    .addLabels([...wholeNumberOperands, Ability.ProcedureUnderstanding, Ability.TextualArticulation])
    .applyLabelVariants([[Area.MultiplicationPartialProducts], [Area.DivisionDividendPartitioning]]);

const compareMethods = new DatasetPermutationBuilder()
    .addLabels([...wholeNumberOperands, Ability.ProcedureUnderstanding, Ability.ProcedureApplicability, Ability.TextualArticulation])
    .applyLabelVariants(arithmeticSingleOperations);

const repairCalculation = new DatasetPermutationBuilder()
    .addLabels([
        ...wholeNumberOperands, Ability.ErrorDetection, Ability.ErrorEvaluation,
        Ability.ErrorResolution, Ability.TextualArticulation
    ])
    .applyLabelVariants(arithmeticSingleOperations);

// 1.2.6 — Explanation uses different number ranges for sums, products and distribution.
const arithmeticLaws = [Area.CommutativeLaw, Area.AssociativeLaw];
const arithmeticDistribution = [Area.Addition, Area.Multiplication, Area.DistributiveLaw];
const explainProperties = new DatasetPermutationBuilder()
    .addLabels([...arithmeticNumerals, Ability.ProcedureUnderstanding])
    .applyLabelVariants([
        ...arithmeticLaws.flatMap(law => additionFactBounds.map(bound => [Area.Addition, law, bound])),
        ...arithmeticFactBounds.map(bound => [...arithmeticDistribution, Scope.ThreeOperands, bound]),
        ...arithmeticLaws.map(law => [Area.Multiplication, law, Scope.ThreeOperands, Scope.NumbersSmaller100])
    ]);
const arithmeticPropertyTask = (...abilities: Ability[]) => new DatasetPermutationBuilder()
    .addLabels([...arithmeticNumerals, Scope.ThreeOperands, Scope.NumbersSmaller100, ...abilities])
    .applyLabelVariants([
        arithmeticDistribution,
        ...arithmeticLaws.flatMap(law => [[Area.Multiplication, law], [Area.Addition, law]])
    ]);
const recognizeProperties = arithmeticPropertyTask(Ability.ConceptClassification);
const simplifyByProperty = arithmeticPropertyTask(Ability.ProcedureApplicability, Ability.ProcedureExecution);

// 1.2.7 — Written algorithms. The learner action varies independently of the operation.
const writtenAlgorithm = (...abilities: Ability[]) => new DatasetPermutationBuilder()
    .addLabels([...wholeNumberOperands, Scope.NumbersSmaller1000000, ...abilities])
    .applyLabelVariants([
        [Area.AdditionStandardAlgorithm], [Area.SubtractionStandardAlgorithm], [Area.MultiplicationStandardAlgorithm]
    ]);
const executeWritten = writtenAlgorithm(Ability.ProcedureExecution);
const explainWritten = writtenAlgorithm(Ability.ProcedureUnderstanding, Ability.TextualArticulation);
const chooseWritten = writtenAlgorithm(Ability.ProcedureApplicability);

// 1.2.8 — Rounding tests plausibility. An inverse check can establish exact correctness.
const checkByEstimation = new DatasetPermutationBuilder()
    .addLabels([Area.IntegerRounding, Ability.PlausibilityEvaluation])
    .applyLabelVariants(arithmeticSingleOperations)
    .applyUpperRangeVariants({bands: [10, 20, 100, 120, 1000]});
const checkByInversion = new DatasetPermutationBuilder()
    .addLabels([...arithmeticOperands, Ability.ProcedureInversion, Ability.CorrectnessEvaluation])
    .applyLabelVariants([[Area.Addition, Area.Subtraction], [Area.Multiplication, Area.Division]]);

// 1.3.1 — A two-step story can repeat one operation or combine two different operations.
const arithmeticStory = (...abilities: Ability[]) => new DatasetPermutationBuilder()
    .addLabels([...arithmeticPositive, Scope.MultiStep, Scope.MultiLevelComposition, Ability.TextualReception, ...abilities])
    .applyLabelVariants([
        ...arithmeticSingleOperations,
        ...arithmeticOperations.flatMap((first, index) => arithmeticOperations.slice(index + 1).map(second => [first, second]))
    ]);
const solveStories = arithmeticStory(Ability.ProcedureExecution);
const explainStorySteps = arithmeticStory(Ability.ResultInterpretation, Ability.TextualArticulation);

// 1.3.2 — The purpose determines how precisely to round a quantity or estimate a result.
const arithmeticRounding = [
    Area.IntegerRounding, ...arithmeticNumerals, Scope.IntegerNumbers,
    Ability.TextualReception, Ability.ProcedureApplicability, Ability.ProcedureExecution
];
const choosePrecision = new DatasetPermutationBuilder().addLabels(arithmeticRounding);
const estimateInContext = new DatasetPermutationBuilder()
    .addLabels([...arithmeticRounding, Scope.TwoOperands, Ability.ProcedureComposition])
    .applyLabelVariants(arithmeticSingleOperations);

// Quantities and measurement

// 2.1.1 — Direct observations and recorded values require different comparisons.
const measureDirections = [[Scope.AscendingOrder], [Scope.DescendingOrder]];
const compareObjects = new DatasetPermutationBuilder()
    .addLabels([Ability.VisualReception])
    .applyLabelVariants([[Area.MeasuringLength], [Area.MeasuringWeight]])
    .applyLabelVariants([[Scope.Greater], [Scope.Less]]);

const orderObjects = new DatasetPermutationBuilder()
    .addLabels([Area.MeasuringLength, Scope.DirectRelation, Ability.ProcedureExecution])
    .applyLabelVariants(measureDirections);

const measureComparisonUnits = [
    [Scope.Euro, Scope.MajorDenomination], [Scope.MeterScale], [Scope.MinuteIntervals],
    [Scope.KilogramScale], [Scope.SquareMeterScale], [Scope.CubicMeterScale]
];
const compareValues = new DatasetPermutationBuilder()
    .addLabels([Scope.IntegerNumbers, Ability.ProcedureExecution])
    .applyLabelVariants(measureComparisonUnits)
    .applyLabelVariants([
        [Area.NumericInequality, Scope.Greater],
        [Area.NumericInequality, Scope.Less],
        [Area.NumericEquality, Scope.Equal]
    ]);

const orderValues = new DatasetPermutationBuilder()
    .addLabels([Area.NumericOrder, Scope.IntegerNumbers, Ability.ProcedureExecution])
    .applyLabelVariants(measureComparisonUnits)
    .applyLabelVariants(measureDirections);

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

// 2.1.4 — One metre, hour or litre supplies the whole for each fraction.
const measureLitres = [Scope.VolumeMeasurement, Scope.LiquidVolumes, Scope.LiterScale];
const interpretFractionalMeasures = new DatasetPermutationBuilder()
    .addLabels([
        Area.FractionNotation, Area.FractionNumeratorInterpretation, Area.FractionDenominatorInterpretation,
        Scope.EqualShares, Ability.Interpretation
    ])
    .applyLabelVariants([
        [Scope.UnitFractions, Scope.HalfFractions],
        [Scope.UnitFractions, Scope.QuarterFractions],
        [Scope.NonUnitFractions, Scope.QuarterFractions]
    ])
    .applyLabelVariants([[Scope.MeterScale], [Scope.HourIntervals], measureLitres]);

// 2.2.1 — Subdivide a fixed length, explain unit coverage and count repeated units.
const unitSubdivision = new DatasetPermutationBuilder()
    .addLabels([Area.UnitScaleRelation, Scope.SegmentScale, Ability.ConceptDerivation]);

const measureTiles = [Area.AreaCalculation, Area.Iteration, Area.Square, Scope.TileScale, Scope.IntegerNumbers];
const explainTiling = new DatasetPermutationBuilder()
    .addLabels([...measureTiles, Ability.Interpretation]);
const countSquares = new DatasetPermutationBuilder()
    .addLabels([...measureTiles, Ability.ProcedureExecution])
    .applyLabelVariants([[], [Scope.SquareCentimeterScale], [Scope.SquareMeterScale]]);

const measureCubes = [Area.Cube, Area.MeasuringVolume, Scope.CubeScale];
const explainPacking = new DatasetPermutationBuilder()
    .addLabels([...measureCubes, Ability.Interpretation]);
const countCubes = new DatasetPermutationBuilder()
    .addLabels([...measureCubes, Area.Numeration, Scope.IntegerNumbers, Ability.ProcedureExecution])
    .applyLabelVariants([[], [Scope.CubicCentimeterScale]]);

// 2.2.2 — Judge the setup or read the instrument. Exact mass and capacity readings require observation.
const measureLiquidVolume = [Area.MeasuringVolume, Scope.LiquidVolumes, Scope.LiterScale];
const assessSetup = new DatasetPermutationBuilder()
    .addLabels([Ability.ProcedureApplicability])
    .applyLabelVariants([
        [Area.MeasuringLength, Scope.PhysicalRuler],
        [Area.MeasuringLength, Scope.Tapemeter],
        [Area.MeasuringTime, Scope.DigitalClock],
        [Area.MeasuringWeight, Scope.DigitalScale],
        measureLiquidVolume
    ]);

const measureLength = new DatasetPermutationBuilder()
    .addLabels([Area.MeasuringLength, Scope.IntegerNumbers, Ability.ProcedureExecution])
    .applyLabelVariants([[Scope.PhysicalRuler], [Scope.Tapemeter]]);

const measureDuration = new DatasetPermutationBuilder()
    .addLabels([Area.MeasuringTime, Area.Difference, Scope.MinuteIntervals, Scope.IntegerNumbers, Ability.ProcedureExecution])
    .applyLabelVariants([[Scope.AnalogClock], [Scope.DigitalClock]]);

const measureMass = new DatasetPermutationBuilder()
    .addLabels([Area.MeasuringWeight, Scope.ObservedMeasurement, Scope.DigitalScale, Ability.ProcedureExecution])
    .applyLabelVariants([[Scope.GramScale], [Scope.KilogramScale]]);
const measureCapacity = new DatasetPermutationBuilder()
    .addLabels([...measureLiquidVolume, Scope.ObservedMeasurement, Ability.ProcedureExecution]);

// 2.3.1 — Use a familiar reference to estimate an unknown quantity.
const estimateWithReference = new DatasetPermutationBuilder()
    .addLabels([Area.Estimation, Ability.ProcedureExecution])
    .applyLabelVariants([
        [Area.MeasuringLength, Scope.CentimeterScale],
        [Area.MeasuringLength, Scope.MeterScale],
        [Area.MeasuringWeight, Scope.GramScale],
        [Area.MeasuringWeight, Scope.KilogramScale],
        measureLiquidVolume
    ]);

// 2.3.2 — Compute an approximation or judge the credibility of a proposed result.
const measureApproximation = (ability: Ability) => new DatasetPermutationBuilder()
    .addLabels([Area.NumericApproximation, Scope.ProvidedMeasurement, Ability.TextualReception, ability])
    .applyLabelVariants([[Area.Addition], [Area.Subtraction]])
    .applyLabelVariants([[Scope.MeterScale], [Scope.KilogramScale], [Scope.MinuteIntervals]]);
const calculateApproximately = measureApproximation(Ability.ProcedureExecution);
const checkPlausibility = measureApproximation(Ability.PlausibilityEvaluation);

// 2.3.3 — Learners choose and perform the operation from the story. Only the solution supplies an equation.
const solveMeasureStories = new DatasetPermutationBuilder()
    .addLabels([
        Scope.SingleStep, Scope.TwoOperands, Scope.IntegerNumbers,
        Ability.TextualReception, Ability.ProcedureExecution
    ])
    .applyLabelVariants([[Scope.MeterScale], [Scope.HourIntervals], [Scope.KilogramScale], measureLitres])
    .applyUpperRangeVariants({through: 100})
    .applyLabelVariants(arithmeticSingleOperations);

// Patterns and functions

// 3.1 — Use a supplied structure, encode it or justify why the decomposition works.
const readArrayTotal = new DatasetPermutationBuilder()
    .addLabels([Area.Addition, Scope.NumberArray, Ability.ProcedureExecution]);

const encodeArray = new DatasetPermutationBuilder().addLabels([
    Area.Addition, Area.IteratedOperation, Area.Equation, Scope.NumberArray, Scope.ExpressionOnOneSide,
    Ability.Formalization
]);

const decomposeRectangle = new DatasetPermutationBuilder().addLabels([
    Area.Rectangle, Area.ShapeDecomposition, Area.AreaCalculation, Area.DistributiveLaw,
    Area.Multiplication, Area.Addition, Scope.ThreeOperands, Ability.ProcedureUnderstanding
]);

const judgeEquality = new DatasetPermutationBuilder()
    .addLabels([
        Area.Equation, Scope.ArabicNumerals, Scope.Base10, Scope.NumbersWithoutNegatives, Ability.CorrectnessEvaluation
    ])
    .applyLabelVariants([[Area.Addition], [Area.Subtraction]])
    .applyUpperRangeVariants({through: 20});

const wholeNumberTerms = [Scope.IntegerNumbers, Scope.NumbersWithoutNegatives];
const equalTerms = [Area.ArithmeticExpression, Area.NumericEquality, ...wholeNumberTerms];

const expressEqualTerms = new DatasetPermutationBuilder().addLabels([
    ...equalTerms, Area.Equation, Scope.ExpressionOnBothSides, Ability.Formalization
]);

const substituteEqualTerm = new DatasetPermutationBuilder()
    .addLabels([...equalTerms, Ability.ProcedureExecution, Ability.ProcedureUnderstanding]);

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

// 3.2 — Reading a table can use a supplied pairing. Explaining the relation requires its own prompt.
const everydayRule = [Area.NumericFunction, Scope.VerbalAlgebraicRepresentation];

const identifyDependence = new DatasetPermutationBuilder().addLabels([
    ...everydayRule, Area.IndependentVariable, Area.DependentVariable,
    Ability.ConceptClassification, Ability.TextualReception
]);

const describeDependence = new DatasetPermutationBuilder()
    .addLabels([...everydayRule, Ability.Interpretation, Ability.TextualArticulation]);

const pairedValues = [...wholeNumberTerms, Scope.TabularAlgebraicRepresentation];

const buildTable = new DatasetPermutationBuilder()
    .addLabels([...pairedValues, Area.RatioEquivalence, Ability.VisualArticulation]);

const recoverPairs = new DatasetPermutationBuilder()
    .addLabels([...pairedValues, Area.RatioEquivalence, Ability.ProcedureInversion]);

const explainTable = new DatasetPermutationBuilder().addLabels([
    ...pairedValues, Area.NumericFunction, Ability.VisualReception, Ability.Interpretation, Ability.TextualArticulation
]);

const solveQuantityStory = new DatasetPermutationBuilder().addLabels([
    Area.NumericFunction, Area.DirectProportionalDependence, Area.ProportionalScaling, ...wholeNumberTerms,
    Ability.TextualReception, Ability.ProcedureExecution
]);

// Space and shape

// 4.1.1 — Relating a view to a plan and following a route require different spatial actions.
const locateOnPlan = new DatasetPermutationBuilder()
    .addLabels([Area.SpatialPosition, Scope.MultipleFramesOfReference, Ability.SpatialInterpretation]);
const followRoute = new DatasetPermutationBuilder()
    .addLabels([Area.SpatialPosition, Ability.SpatialNavigation]);

// 4.1.2 — A net records face adjacency. A building plan records the positions and heights of stacks.
const relativePosition = new DatasetPermutationBuilder()
    .addLabels([Area.SpatialPosition, Ability.SpatialInterpretation])
    .applyLabelVariants([[Scope.Above], [Scope.Below], [Scope.Beside], [Scope.Behind], [Scope.Ahead]]);
const geometryBoxNet = [Area.ShapeDecomposition, Area.RectangularPrism, Scope.GeometricNet];
const netFromSolid = new DatasetPermutationBuilder()
    .addLabels([...geometryBoxNet, Ability.VisualArticulation]);
const planToBuilding = new DatasetPermutationBuilder()
    .addLabels([Area.SpatialPosition, Area.Cube, Scope.ThreeDimensional, Ability.SpatialInterpretation]);

// 4.1.3 — Predict the result of a spatial operation before any pieces are moved.
const composeMentally = new DatasetPermutationBuilder()
    .addLabels([Area.ShapeSynthesis, Scope.SingleLevelComposition, Ability.SpatialImagination])
    .applyLabelVariants([
        [Area.Rectangle], [Area.Square], [Area.Triangle], [Area.Hexagon], [Area.Trapezoid],
        [Area.HalfCircle], [Area.QuarterCircle], [Area.Cube], [Area.RectangularPrism], [Area.Cone], [Area.Cylinder]
    ]);
const predictParts = new DatasetPermutationBuilder()
    .addLabels([Area.ShapeDecomposition, Scope.TwoDimensional, Ability.SpatialImagination]);
const foldNet = new DatasetPermutationBuilder()
    .addLabels([...geometryBoxNet, Ability.SpatialImagination]);
const geometryMotions = [[Area.Reflection], [Area.Rotation], [Area.Translation]];
const predictMotion = new DatasetPermutationBuilder()
    .addLabels([Scope.TwoDimensional, Scope.VisualGeometry, Ability.SpatialImagination])
    .applyLabelVariants(geometryMotions);

// 4.2.1 — A circle or sphere has no visible orientation change.
const geometryPlaneFigures = [Area.Circle, Area.Square, Area.Rectangle, Area.Triangle, Area.Hexagon];
const geometrySolids = [Area.Cube, Area.Sphere, Area.Cone, Area.Cylinder];
const geometryShapes = [...geometryPlaneFigures, ...geometrySolids];
const nameShapes = new DatasetPermutationBuilder()
    .addLabels([Area.ShapeNaming, Scope.ShapeSizeVariation, Ability.VisualRecognition])
    .applyLabelVariants(geometryShapes.map(shape =>
        shape === Area.Circle || shape === Area.Sphere ? [shape] : [shape, Scope.ShapeOrientationVariation]));
const classifyDimension = new DatasetPermutationBuilder()
    .addLabels([Area.ShapeClassification, Scope.ShapeProperties, Ability.ConceptClassification])
    .applyLabelVariants([
        ...geometryPlaneFigures.map(shape => [shape, Scope.TwoDimensional]),
        ...geometrySolids.map(shape => [shape, Scope.ThreeDimensional])
    ]);
const classifyAttributes = new DatasetPermutationBuilder()
    .addLabels([Area.ShapeClassification, Scope.ShapeAttributes, Ability.ConceptClassification])
    .applyLabelVariants([[Scope.AngleCount], [Scope.FaceCount, Scope.Equal]]);
const inheritProperties = new DatasetPermutationBuilder()
    .addLabels([Area.ShapeSubsumption, Scope.ShapeAttributes, Scope.TwoDimensional, Ability.ConceptDerivation]);

// 4.2.2 — An everyday object can have a circular outline and a cylindrical body.
const geometryInContext = (shapes: Area[]) => new DatasetPermutationBuilder()
    .addLabels([Area.ShapeNaming, Scope.PhysicalGeometry, Ability.VisualRecognition])
    .applyLabelVariants(shapes.map(shape => [shape]));
const recognizeOutlines = geometryInContext(geometryPlaneFigures);
const recognizeSolids = geometryInContext(geometrySolids);

// 4.2.3 — Face joins, edge connections and occupied cells determine different solid models.
const buildOutline = new DatasetPermutationBuilder()
    .addLabels([Area.ShapeSynthesis, Scope.ShapeAttributes, Scope.GeometrySticks, Ability.VisualArticulation])
    .applyLabelVariants([[Area.Triangle], [Area.Square], [Area.Rectangle], [Area.Hexagon]]);
const geometrySolidModel = [Area.ShapeSynthesis, Scope.ThreeDimensional, Ability.SpatialGeneration];
const buildSurface = new DatasetPermutationBuilder()
    .addLabels([...geometrySolidModel, Scope.GeometricNet]);
const buildFrame = new DatasetPermutationBuilder()
    .addLabels([...geometrySolidModel, Scope.GeometrySticks]);
const buildFilled = new DatasetPermutationBuilder()
    .addLabels([...geometrySolidModel, Area.Cube])
    .applyLabelVariants([[Scope.PhysicalGeometry], [Scope.DigitalGeometryTool]]);
const tilePlaneModel = new DatasetPermutationBuilder()
    .addLabels([Area.ShapeSynthesis, Scope.TwoDimensional, Ability.SpatialGeneration])
    .applyLabelVariants([[Scope.Patternblocks], [Scope.DigitalGeometryTool]]);
const investigateModels = new DatasetPermutationBuilder()
    .addLabels([
        Area.ShapeDecomposition, Scope.ShapeAttributes, Ability.VisualDecomposition, Ability.TextualArticulation
    ])
    .applyLabelVariants([
        [Scope.TwoDimensional, Scope.Patternblocks], [Scope.TwoDimensional, Scope.DigitalGeometryTool],
        [Scope.ThreeDimensional, Scope.PhysicalGeometry], [Scope.ThreeDimensional, Scope.GeometricNet],
        [Scope.ThreeDimensional, Scope.GeometrySticks], [Scope.ThreeDimensional, Scope.DigitalGeometryTool]
    ]);

// 4.2.4 — Compare feature counts, area and perimeter, or volume in equal cube units.
const compareFeatures = new DatasetPermutationBuilder()
    .addLabels([Area.NumericInequality, Scope.ShapeAttributes, Ability.VisualReception])
    .applyLabelVariants(geometryShapes.map(shape => [shape]));
const compareAreaPerimeter = new DatasetPermutationBuilder().addLabels([
    Area.PerimeterCalculation, Area.AreaCalculation, Area.Rectangle, Scope.Equal, Ability.ConceptClassification
]);
const compareVolumes = new DatasetPermutationBuilder()
    .addLabels([
        Area.MeasuringVolume, Area.Cube, Area.Numeration, Scope.CubeScale, Scope.IntegerNumbers, Ability.ProcedureExecution
    ])
    .applyLabelVariants([
        [Area.NumericEquality, Scope.Equal],
        [Area.NumericInequality, Scope.Greater],
        [Area.NumericInequality, Scope.Less]
    ]);

// 4.2.5 — Freehand, instrument and digital drawings. The figure determines the accompanying instrument.
const geometryDrawingModes = (figure: (Area | Scope)[], instrument: Scope) => [
    figure, [...figure, Scope.PhysicalRuler, instrument], [...figure, Scope.DigitalGeometryTool]
];
const drawFigures = new DatasetPermutationBuilder()
    .addLabels([Ability.VisualArticulation])
    .applyLabelVariants([
        ...geometryDrawingModes([Area.LinearShapeDrawing, Area.Triangle, Scope.ProvidedMeasurement], Scope.Protractor),
        ...geometryDrawingModes([Area.LinearShapeDrawing, Area.Polygon, Area.ParallelismRelation], Scope.Protractor),
        ...geometryDrawingModes([Area.CircularShapeDrawing, Area.Circle, Scope.ProvidedMeasurement], Scope.Compass)
    ]);

// 4.3.1 — Produce the transformed figure on a grid.
const geometryGridDrawing = [Scope.VisualGeometry, Ability.SpatialGeneration, Ability.VisualArticulation];
const resizeOnGrid = new DatasetPermutationBuilder()
    .addLabels([Area.ShapeResizingConservation, Area.ProportionalScaling, ...geometryGridDrawing]);
const reflectOnGrid = new DatasetPermutationBuilder()
    .addLabels([Area.Reflection, Scope.TwoDimensional, ...geometryGridDrawing]);

// 4.3.2 — Recognize a possible fold and explain why the reflection preserves the figure.
const recognizeSymmetry = new DatasetPermutationBuilder()
    .addLabels([Area.ShapeReflection, Scope.Foldable, Ability.ConceptClassification, Ability.VisualRecognition]);
const explainReflection = new DatasetPermutationBuilder().addLabels([
    Area.ShapeReflection, Area.Reflection, Area.SymmetryRelation, Scope.Foldable,
    Ability.SpatialInterpretation, Ability.TextualArticulation
]);

// 4.3.3 — Identify the motion, then specify how it maps one motif onto its neighbor.
const geometryPatternMotion = (...abilities: Ability[]) => new DatasetPermutationBuilder()
    .addLabels([Area.PatternRecognition, Scope.VisualGeometry, ...abilities])
    .applyLabelVariants(geometryMotions);
const recognizePatternMotion = geometryPatternMotion(Ability.VisualRecognition);
const describePatternMotion = geometryPatternMotion(Ability.SpatialInterpretation, Ability.TextualArticulation);

// Data and chance

// 5.1 — Separate recording individual observations from organizing them into a distribution.
const planSurvey = new DatasetPermutationBuilder().addLabels([
    Area.StatisticalQuestion, Area.SampleSurvey, Area.StatisticalVariable,
    Ability.ProcedureComposition, Ability.TextualArticulation
]);

const recordResults = new DatasetPermutationBuilder()
    .addLabels([Area.StatisticalVariable, Scope.DataTable, Ability.InformationExtraction, Ability.Formalization]);

const frequencies = [Area.FrequencyDistribution, Scope.IntegerNumbers];
const unitGraphs = [[Scope.PictureGraph], [Scope.BarGraph, Scope.StepsOf1]];
const displayFormats = [[Scope.DataTable], [Scope.BarGraph], [Scope.PictureGraph]];

const organizeObservations = new DatasetPermutationBuilder()
    .addLabels([...frequencies, Area.ObjectSorting, Ability.ConceptClassification, Ability.VisualArticulation])
    .applyLabelVariants(unitGraphs);

// Pair each bar interval with counts that lie on its ticks. Picture graphs use whole symbols.
const graphScales = [
    [Scope.EvenNumbers, Scope.StepsOf2],
    [Scope.MultiplesOf5, Scope.StepsOf5],
    [Scope.MultiplesOf10, Scope.StepsOf10]
];

const constructGraphs = new DatasetPermutationBuilder()
    .addLabels([...frequencies, Ability.VisualArticulation])
    .applyLabelVariants([
        ...unitGraphs,
        ...graphScales.map(([counts]) => [Scope.PictureGraph, counts]),
        ...graphScales.map(scale => [Scope.BarGraph, ...scale])
    ]);

const readGraphs = new DatasetPermutationBuilder()
    .addLabels([...frequencies, Ability.Interpretation])
    .applyLabelVariants(unitGraphs);

const constructTable = new DatasetPermutationBuilder()
    .addLabels([...frequencies, Scope.DataTable, Ability.VisualArticulation]);

const readTable = new DatasetPermutationBuilder()
    .addLabels([...frequencies, Scope.DataTable, Ability.InformationExtraction]);

const digitalDisplay = new DatasetPermutationBuilder()
    .addLabels([...frequencies, Scope.DigitalTool, Ability.ProcedureExecution, Ability.VisualArticulation])
    .applyLabelVariants(displayFormats);

const compareFrequencies = new DatasetPermutationBuilder()
    .addLabels([
        ...frequencies, Area.Subtraction, Scope.BarGraph, Scope.SingleStep,
        Ability.InformationExtraction, Ability.ProcedureExecution
    ])
    .applyLabelVariants([[Scope.StepsOf1], ...graphScales]);

const interpretData = new DatasetPermutationBuilder()
    .addLabels([...frequencies, Ability.ResultInterpretation, Ability.TextualArticulation])
    .applyLabelVariants(displayFormats);

const critiqueScale = new DatasetPermutationBuilder().addLabels([
    ...frequencies, Area.DisplayReferenceValue, Scope.BarGraph, Ability.BiasDetection, Ability.TextualArticulation
]);

const listPossibilities = new DatasetPermutationBuilder().addLabels([
    Area.ExhaustiveEnumeration, Area.SampleSpace, Scope.FixedLengthJointTrial, Scope.ProbabilityRepresentation,
    Ability.VisualArticulation
]);

const countCombinations = new DatasetPermutationBuilder().addLabels([
    Area.ExhaustiveEnumeration, Area.FiniteSetCardinality, Ability.ProcedureExecution, Ability.VisualArticulation
]);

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

// Preserve the original pilot-first order of the exported targets and backlog.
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
        'Draw the next figures using the given growth or rotation rule.'),

    // Number and operations
    ...toTargets('KMK.P22.i1.x7y-interpret-products', interpretProducts),
    ...toTargets('KMK.P22.i1.x7y-interpret-quotients', interpretQuotients),
    ...toTargets('KMK.P22.i1.x7y-use-inverse-relationships', useInverseRelationships),
    ...toTargets('KMK.P22.i1.e9u-decompose', decompose),
    ...toTargets('KMK.P22.i1.e9u-recover-quotients', recoverQuotients),
    ...toTargets('KMK.P22.i1.a5v-explain-properties', explainProperties),
    ...toTargets('KMK.P22.i1.f3p-check-by-estimation', checkByEstimation),

    // Quantities and measurement
    ...toTargets('KMK.P22.i1.r4a-compare-objects', compareObjects),
    ...toTargets('KMK.P22.i1.r4a-order-objects', orderObjects),
    ...toTargets('KMK.P22.i1.x2f-unit-subdivision', unitSubdivision),
    ...toTargets('KMK.P22.i1.x2f-explain-tiling', explainTiling),
    ...toTargets('KMK.P22.i1.x2f-count-squares', countSquares),
    ...toTargets('KMK.P22.i1.x2f-explain-packing', explainPacking),
    ...toTargets('KMK.P22.i1.x2f-count-cubes', countCubes),
    ...toTargets('KMK.P22.i1.x3y-measure-length', measureLength),
    ...toTargets('KMK.P22.i1.x3y-measure-duration', measureDuration),
    ...toTargets('KMK.P22.i1.d2a-estimate-with-reference', estimateWithReference),

    // Patterns and functions
    ...toTargets('KMK.P22.i1.y5s-read-array-total', readArrayTotal),
    ...toTargets('KMK.P22.i1.y5s-encode-array', encodeArray),
    ...toTargets('KMK.P22.i1.y5s-decompose-rectangle', decomposeRectangle),
    ...toTargets('KMK.P22.i1.a9h-judge-equality', judgeEquality),
    ...toTargets('KMK.P22.i1.g7h-build-table', buildTable),
    ...toTargets('KMK.P22.i1.g7h-recover-pairs', recoverPairs),

    // Space and shape
    ...toTargets('KMK.P22.i1.x9g-relative-position', relativePosition),
    ...toTargets('KMK.P22.i1.x9g-net-from-solid', netFromSolid),
    ...toTargets('KMK.P22.i1.r6r-name-shapes', nameShapes),
    ...toTargets('KMK.P22.i1.r6r-classify-dimension', classifyDimension),
    ...toTargets('KMK.P22.i1.r6r-classify-attributes', classifyAttributes),
    ...toTargets('KMK.P22.i1.r6r-inherit-properties', inheritProperties),
    ...toTargets('KMK.P22.i1.a5x-recognize-outlines', recognizeOutlines),
    ...toTargets('KMK.P22.i1.v9y-build-outline', buildOutline),
    ...toTargets('KMK.P22.i1.g3t-compare-features', compareFeatures),
    ...toTargets('KMK.P22.i1.g3t-compare-area-perimeter', compareAreaPerimeter),
    ...toTargets('KMK.P22.i1.b7e-draw-figures', drawFigures),
    ...toTargets('KMK.P22.i1.y6u-recognize-symmetry', recognizeSymmetry),

    // Data and chance
    ...toTargets('KMK.P22.i1.b7a-organize-observations', organizeObservations),
    ...toTargets('KMK.P22.i1.v9e-construct-graphs', constructGraphs),
    ...toTargets('KMK.P22.i1.v9e-read-graphs', readGraphs),
    ...toTargets('KMK.P22.i1.g9x-list-possibilities', listPossibilities)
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

const additiveModelMeaning = defineImplementationPackage({
    id: 'additive-model-meaning',
    description: 'Depict a change to a collection and ask how the quantities relate to the operation.',
    generators: [{module: 'additive-change-models', strategy: 'new'}],
    views: [{module: 'operations-additive-meaning', strategy: 'new'}]
});

const additiveFactInversion = defineImplementationPackage({
    id: 'additive-fact-inversion',
    description: 'Link an addition fact to the subtraction that recovers a missing part.',
    generators: [{module: 'integer-add-subtract-strategies', strategy: 'expand'}],
    views: [{module: 'operations-additive-fact-inversion', strategy: 'new'}]
});

const placeValueFactTransfer = defineImplementationPackage({
    id: 'place-value-fact-transfer',
    description: 'Extend known facts to related calculations by scaling quantities by powers of ten.',
    generators: [{module: 'arithmetic-known-fact-derivation', strategy: 'expand'}],
    views: [{module: 'operations-scaled-facts', strategy: 'new'}]
});

const adaptiveArithmetic = defineImplementationPackage({
    id: 'adaptive-arithmetic',
    description: 'Provide calculations that admit useful splits, adjustments or other mental strategies.',
    generators: [{module: 'arithmetic-strategy-adaptation', strategy: 'new'}],
    views: [{module: 'operations-adaptive-strategy', strategy: 'new'}]
});

const arithmeticPropertyRecognition = defineImplementationPackage({
    id: 'arithmetic-property-recognition',
    description: 'Present equivalent expressions related by a single unnamed arithmetic property.',
    generators: [{module: 'arithmetic-property-relations', strategy: 'reuse'}],
    views: [{module: 'operations-property-identification', strategy: 'new'}]
});

const arithmeticPropertyShortcuts = defineImplementationPackage({
    id: 'arithmetic-property-shortcuts',
    description: 'Select operands for which a change of order, grouping or distribution simplifies the work.',
    generators: [{module: 'arithmetic-property-relations', strategy: 'expand'}],
    views: [{module: 'operations-simplify-by-property', strategy: 'new'}]
});

const inverseArithmeticChecks = defineImplementationPackage({
    id: 'inverse-arithmetic-checks',
    description: 'Supply a candidate answer and require verification by reversing the operation.',
    generators: [{module: 'arithmetic-inverse-checks', strategy: 'new'}],
    views: [{module: 'operations-inverse-check', strategy: 'new'}]
});

const storyStepInterpretation = defineImplementationPackage({
    id: 'story-step-interpretation',
    description: 'Use two-step stories to elicit independent calculation and interpretation of the results.',
    generators: [{module: 'arithmetic-word-problems-two-step', strategy: 'reuse'}],
    views: [
        {module: 'operations-story-step-meaning', strategy: 'new'},
        {module: 'operations-unscaffolded-story', strategy: 'new'}
    ]
});

const purposefulRounding = defineImplementationPackage({
    id: 'purposeful-rounding',
    description: 'Make the required precision depend on a practical decision or tolerance.',
    generators: [{module: 'contextual-rounding', strategy: 'new'}],
    views: [
        {module: 'operations-rounding-choice', strategy: 'new'},
        {module: 'operations-contextual-estimate', strategy: 'new'}
    ]
});

const measuredQuantityOrder = defineImplementationPackage({
    id: 'measured-quantity-order',
    description: 'Compare and order written amounts of money, length, time, mass, area and volume.',
    generators: [{module: 'measured-quantity-sets', strategy: 'new'}],
    views: [
        {module: 'measure-quantity-compare', strategy: 'new'},
        {module: 'measure-quantity-order', strategy: 'new'}
    ]
});

const fractionalMeasureMeaning = defineImplementationPackage({
    id: 'fractional-measure-meaning',
    description: 'Connect fractions of a metre, hour or litre to equal parts of the whole unit.',
    generators: [{module: 'fractional-unit-parts', strategy: 'new'}],
    views: [{module: 'measure-fraction-interpretation', strategy: 'new'}]
});

const measurementSetup = defineImplementationPackage({
    id: 'measurement-setup',
    description: 'Contrast correct measurement procedures with plausible errors in instrument setup.',
    generators: [{module: 'measurement-setups', strategy: 'new'}],
    views: [{module: 'measure-setup-choice', strategy: 'new'}]
});

const observedInstrumentReadings = defineImplementationPackage({
    id: 'observed-instrument-readings',
    description: 'Distinguish reading an instrument from estimating with a reference object.',
    generators: [
        {module: 'measurement-mass', strategy: 'reuse'},
        {module: 'measurement-liquid-volume', strategy: 'reuse'}
    ],
    views: [
        {module: 'measure-mass', strategy: 'expand'},
        {module: 'measure-liquid-volume', strategy: 'expand'}
    ]
});

const approximateMeasureCalculations = defineImplementationPackage({
    id: 'approximate-measure-calculations',
    description: 'Use approximate measurements for contextual calculations and plausibility checks.',
    generators: [{module: 'approximate-measure-stories', strategy: 'new'}],
    views: [
        {module: 'measure-approximate-result', strategy: 'new'},
        {module: 'measure-result-plausibility', strategy: 'new'}
    ]
});

const measurementContextArithmetic = defineImplementationPackage({
    id: 'measurement-context-arithmetic',
    description: 'Present same-unit word problems without disclosing the operation or equation.',
    generators: [{module: 'measurement-word-problems', strategy: 'reuse'}],
    views: [{module: 'measurement-context-solution', strategy: 'new'}]
});

const equalValueExpressionWork = defineImplementationPackage({
    id: 'equal-value-expression-work',
    description: 'Elicit the construction and substitution of expressions with a common value.',
    generators: [{module: 'equal-value-expressions', strategy: 'new'}],
    views: [
        {module: 'equal-value-expression-writing', strategy: 'new'},
        {module: 'equal-value-term-replacement', strategy: 'new'}
    ]
});

const primaryEverydayDependence = defineImplementationPackage({
    id: 'primary-everyday-dependence',
    description: 'Model familiar whole-number relationships in words, paired tables and scaling problems.',
    generators: [{module: 'everyday-quantity-rules', strategy: 'new'}],
    views: [
        {module: 'everyday-dependence-roles', strategy: 'new'},
        {module: 'everyday-dependence-explanation', strategy: 'new'},
        {module: 'paired-table-explanation', strategy: 'new'},
        {module: 'everyday-quantity-problem', strategy: 'new'}
    ]
});

const landmarkOrientation = defineImplementationPackage({
    id: 'landmark-orientation',
    description: 'Relate landmarks, orientations and routes on a plan to an observer’s position.',
    generators: [{module: 'landmark-layouts', strategy: 'new'}],
    views: [
        {module: 'landmark-location', strategy: 'new'},
        {module: 'landmark-route', strategy: 'new'}
    ]
});

const cubeBuildingPlans = defineImplementationPackage({
    id: 'cube-building-plans',
    description: 'Supply corresponding plan and oblique views of a stack of cubes.',
    generators: [{module: 'cube-building-plans', strategy: 'new'}],
    views: [{module: 'match-building-view', strategy: 'new'}]
});

const mentalShapeComposition = defineImplementationPackage({
    id: 'mental-shape-composition',
    description: 'Make the choice view accept the assembly problem while hiding the finished arrangement.',
    generators: [{module: 'shape-compose-shapes', strategy: 'reuse'}],
    views: [{module: 'shape-compose-shapes', strategy: 'expand'}]
});

const shapeDissectionPrediction = defineImplementationPackage({
    id: 'shape-dissection-prediction',
    description: 'Generate a cut through a figure and plausible alternatives for the resulting pieces.',
    generators: [{module: 'shape-dissection-scenes', strategy: 'new'}],
    views: [{module: 'shape-predict-parts', strategy: 'new'}]
});

const solidNetFolding = defineImplementationPackage({
    id: 'solid-net-folding',
    description: 'Relate face markings on an unfolded box to adjacency in the folded solid.',
    generators: [{module: 'polyhedral-nets', strategy: 'reuse'}],
    views: [{module: 'solid-net-fold-prediction', strategy: 'new'}]
});

const planeGridMotions = defineImplementationPackage({
    id: 'plane-grid-motions',
    description: 'Support predicting and drawing transformed figures on an unnumbered grid.',
    generators: [{module: 'plane-grid-motions', strategy: 'new'}],
    views: [
        {module: 'shape-predict-motion', strategy: 'new'},
        {module: 'shape-draw-mirror-image', strategy: 'new'}
    ]
});

const contextualSolids = defineImplementationPackage({
    id: 'contextual-solids',
    description: 'Extend everyday shape recognition to whole objects with visible depth cues.',
    generators: [{module: 'shape-env-shapes', strategy: 'expand'}],
    views: [{module: 'shape-env-shapes', strategy: 'expand'}]
});

const solidModelConstruction = defineImplementationPackage({
    id: 'solid-model-construction',
    description: 'Represent a solid by its joined faces, its edges or a complete filling of unit cubes.',
    generators: [{module: 'solid-model-parts', strategy: 'new'}],
    views: [{module: 'shape-build-solid-model', strategy: 'new'}]
});

const planeModelConstruction = defineImplementationPackage({
    id: 'plane-model-construction',
    description: 'Supply physical or digital tiles and an exactly coverable region.',
    generators: [{module: 'plane-model-parts', strategy: 'new'}],
    views: [{module: 'shape-tile-model', strategy: 'new'}]
});

const modelInvestigation = defineImplementationPackage({
    id: 'model-investigation',
    description: 'Support taking apart plane and solid models, including with digital tools.',
    generators: [{module: 'shape-model-dissection', strategy: 'new'}],
    views: [{module: 'shape-examine-model', strategy: 'new'}]
});

const unitCubeVolumeComparison = defineImplementationPackage({
    id: 'unit-cube-volume-comparison',
    description: 'Supply two solids with recoverable cube counts at a common unit scale.',
    generators: [{module: 'volume-unit-cubes', strategy: 'expand'}],
    views: [{module: 'compare-cube-volumes', strategy: 'new'}]
});

const planeGridResizing = defineImplementationPackage({
    id: 'plane-grid-resizing',
    description: 'Supply a grid polygon and a doubling or halving factor with integral image lengths.',
    generators: [{module: 'plane-grid-resizing', strategy: 'new'}],
    views: [{module: 'shape-resize-on-grid', strategy: 'new'}]
});

const reflectionSymmetryExplanation = defineImplementationPackage({
    id: 'reflection-symmetry-explanation',
    description: 'Show corresponding points and fixed points on a figure with a symmetry axis.',
    generators: [{module: 'shape-line-symmetry', strategy: 'expand'}],
    views: [{module: 'shape-explain-reflection-symmetry', strategy: 'new'}]
});

const motifTransformations = defineImplementationPackage({
    id: 'motif-transformations',
    description: 'Relate marked copies of an asymmetric motif in a repeating design by an unambiguous motion.',
    generators: [{module: 'motif-transformations', strategy: 'new'}],
    views: [
        {module: 'shape-identify-pattern-motion', strategy: 'new'},
        {module: 'shape-describe-pattern-motion', strategy: 'new'}
    ]
});

const primarySurveyPlanning = defineImplementationPackage({
    id: 'primary-survey-planning',
    description: 'Connect a question that admits varied answers to a sampling and recording plan.',
    generators: [{module: 'statistical-questions', strategy: 'expand'}],
    views: [{module: 'simple-survey-plan', strategy: 'new'}]
});

const primaryObservationRecords = defineImplementationPackage({
    id: 'primary-observation-records',
    description: 'Present a sequence of observations or trials with enough information to record each event.',
    generators: [{module: 'observation-records', strategy: 'new'}],
    views: [{module: 'observation-log', strategy: 'new'}]
});

const primaryFrequencyTables = defineImplementationPackage({
    id: 'primary-frequency-tables',
    description: 'Support constructing and reading simple category frequency tables.',
    generators: [{module: 'statistical-graphs', strategy: 'reuse'}],
    views: [
        {module: 'category-table-construction', strategy: 'new'},
        {module: 'category-table-lookup', strategy: 'new'}
    ]
});

const digitalFrequencyDisplays = defineImplementationPackage({
    id: 'digital-frequency-displays',
    description: 'Show a digital editor and require choices that determine the resulting display.',
    generators: [{module: 'statistical-graphs', strategy: 'reuse'}],
    views: [{module: 'digital-frequency-display', strategy: 'new'}]
});

const primaryChartComparison = defineImplementationPackage({
    id: 'primary-chart-comparison',
    description: 'Withhold the counts and equation so the comparison requires reading the bars and scale.',
    generators: [{module: 'statistical-graphs', strategy: 'reuse'}],
    views: [{module: 'bar-category-difference', strategy: 'new'}]
});

const primaryDisplayReasoning = defineImplementationPackage({
    id: 'primary-display-reasoning',
    description: 'Ask for conclusions from a display and for criticism of misleading visual scales.',
    generators: [{module: 'statistical-graphs', strategy: 'expand'}],
    views: [
        {module: 'category-conclusion', strategy: 'new'},
        {module: 'bar-baseline-critique', strategy: 'new'}
    ]
});

const primarySystematicCounting = defineImplementationPackage({
    id: 'primary-systematic-counting',
    description: 'Represent everyday choices whose combinations can be enumerated systematically.',
    generators: [{module: 'finite-choice-products', strategy: 'new'}],
    views: [{module: 'systematic-list-and-count', strategy: 'new'}]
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
        'Order the estimated chances of events using the same trial log and allow ties.'),

    // Number and operations
    ...toImplementationTodos('KMK.P22.i1.x7y-interpret-additive-models', interpretAdditiveModels, additiveModelMeaning,
        'Explain the roles of the initial set, the objects joined or removed and the resulting set.'),
    ...toImplementationTodos('KMK.P22.i1.e9u-recover-differences', recoverDifferences, additiveFactInversion,
        'Use the supplied sum to find the difference directly, without counting up.'),
    ...toImplementationTodos('KMK.P22.i1.e2q-transfer-facts', transferFacts, placeValueFactTransfer,
        'Identify which terms changed and transfer the basic fact to calculate through one million.'),
    ...toImplementationTodos('KMK.P22.i1.q3h-adapt-strategies', adaptStrategies, adaptiveArithmetic,
        'Choose a strategy suited to the operands, adapt it and show the intermediate calculations.'),
    ...toImplementationTodos('KMK.P22.i1.a5v-recognize-properties', recognizeProperties, arithmeticPropertyRecognition,
        'Identify a change in order, grouping or distribution without a property name as a hint.'),
    ...toImplementationTodos('KMK.P22.i1.a5v-simplify-by-property', simplifyByProperty, arithmeticPropertyShortcuts,
        'Construct an easier equivalent calculation using a property and evaluate it.'),
    ...toImplementationTodos('KMK.P22.i1.f3p-check-by-inversion', checkByInversion, inverseArithmeticChecks,
        'Compute the inverse and decide whether it recovers the original quantity.'),
    ...toImplementationTodos('KMK.P22.i1.x2q-explain-story-steps', explainStorySteps, storyStepInterpretation,
        'Explain what each result counts or measures and why the intermediate quantity is needed.'),
    ...toImplementationTodos('KMK.P22.i1.x2q-solve-stories', solveStories, storyStepInterpretation,
        'Determine and execute both operations from the story. Reserve the equation for the solution.'),
    ...toImplementationTodos('KMK.P22.i1.r6x-choose-precision', choosePrecision, purposefulRounding,
        'Choose the coarsest adequate place and round the quantity.'),
    ...toImplementationTodos('KMK.P22.i1.r6x-estimate-in-context', estimateInContext, purposefulRounding,
        'Choose rounded inputs, combine them and use the estimate to make the decision.'),

    // Quantities and measurement
    ...toImplementationTodos('KMK.P22.i1.r4a-compare-values', compareValues, measuredQuantityOrder,
        'Compare two like-unit amounts with the correct relation, including equality.'),
    ...toImplementationTodos('KMK.P22.i1.r4a-order-values', orderValues, measuredQuantityOrder,
        'Arrange several distinct amounts in the requested direction and retain their units.'),
    ...toImplementationTodos('KMK.P22.i1.r9b-interpret-fractional-measures', interpretFractionalMeasures, fractionalMeasureMeaning,
        'Explain which equal parts make up a half, quarter or three quarters of the unit.'),
    ...toImplementationTodos('KMK.P22.i1.x3y-assess-setup', assessSetup, measurementSetup,
        'Choose a valid setup by checking alignment, timing, taring or the liquid level.'),
    ...toImplementationTodos('KMK.P22.i1.x3y-measure-mass', measureMass, observedInstrumentReadings,
        'Read the digital scale and give the mass in grams or kilograms.'),
    ...toImplementationTodos('KMK.P22.i1.x3y-measure-capacity', measureCapacity, observedInstrumentReadings,
        'Read the liquid level on a graduated vessel and report litres.'),
    ...toImplementationTodos('KMK.P22.i1.c9f-calculate-approximately', calculateApproximately, approximateMeasureCalculations,
        'Choose convenient approximations for a useful total or difference in the given unit.'),
    ...toImplementationTodos('KMK.P22.i1.c9f-check-plausibility', checkPlausibility, approximateMeasureCalculations,
        'Judge a proposed result against an independent estimate and explain the verdict in units.'),
    ...toImplementationTodos('KMK.P22.i1.x3h-solve-measure-stories', solveMeasureStories, measurementContextArithmetic,
        'Derive the operation from the story, calculate and report the appropriate count or measure.'),

    // Patterns and functions
    ...toImplementationTodos('KMK.P22.i1.a9h-express-equal-terms', expressEqualTerms, equalValueExpressionWork,
        'Write two distinct composite expressions for the given number and join them with an equal sign.'),
    ...toImplementationTodos('KMK.P22.i1.a9h-substitute-equal-term', substituteEqualTerm, equalValueExpressionWork,
        'Replace a marked term with an easier one, justify equality and finish the calculation.'),
    ...toImplementationTodos('KMK.P22.i1.v6v-identify-dependence', identifyDependence, primaryEverydayDependence,
        'Identify the input quantity and the quantity that depends on it in a familiar situation.'),
    ...toImplementationTodos('KMK.P22.i1.v6v-describe-dependence', describeDependence, primaryEverydayDependence,
        'State in words how the second quantity changes with the first.'),
    ...toImplementationTodos('KMK.P22.i1.g7h-explain-table', explainTable, primaryEverydayDependence,
        'Explain the rule behind a table of paired values and check it against several rows.'),
    ...toImplementationTodos('KMK.P22.i1.g7q-solve-quantity-story', solveQuantityStory, primaryEverydayDependence,
        'Apply simple direct proportion to a new quantity in a price or grouping problem.'),

    // Space and shape
    ...toImplementationTodos('KMK.P22.i1.g4q-locate-on-plan', locateOnPlan, landmarkOrientation,
        'Locate a landmark by aligning its neighbors and direction with a differently oriented view.'),
    ...toImplementationTodos('KMK.P22.i1.g4q-follow-route', followRoute, landmarkOrientation,
        'Follow turns from a given position and facing direction to identify the destination.'),
    ...toImplementationTodos('KMK.P22.i1.x9g-plan-to-building', planToBuilding, cubeBuildingPlans,
        'Match the occupied positions and column heights on an oriented plan to the building.'),
    ...toImplementationTodos('KMK.P22.i1.e9q-compose-mentally', composeMentally, mentalShapeComposition,
        'Predict which pieces can form the given figure or solid in one join.'),
    ...toImplementationTodos('KMK.P22.i1.e9q-predict-parts', predictParts, shapeDissectionPrediction,
        'Visualize the parts produced by the marked cut before seeing the separated pieces.'),
    ...toImplementationTodos('KMK.P22.i1.e9q-fold-net', foldNet, solidNetFolding,
        'Predict which faces will share an edge after folding the net.'),
    ...toImplementationTodos('KMK.P22.i1.e9q-predict-motion', predictMotion, planeGridMotions,
        'Choose the image of an asymmetric figure after a given slide, turn or flip.'),
    ...toImplementationTodos('KMK.P22.i1.a5x-recognize-solids', recognizeSolids, contextualSolids,
        'Name the solid suggested by the entire object, distinguishing it from its outline or face.'),
    ...toImplementationTodos('KMK.P22.i1.v9y-build-surface', buildSurface, solidModelConstruction,
        'Fold the faces into a closed shell and show which edges join.'),
    ...toImplementationTodos('KMK.P22.i1.v9y-build-frame', buildFrame, solidModelConstruction,
        'Construct the edge model so that the sticks meet at the required vertices.'),
    ...toImplementationTodos('KMK.P22.i1.v9y-build-filled', buildFilled, solidModelConstruction,
        'Fill every layer of the solid with physical or virtual cubes, including concealed positions.'),
    ...toImplementationTodos('KMK.P22.i1.v9y-tile-plane-model', tilePlaneModel, planeModelConstruction,
        'Form the plane model by fitting the pieces together without gaps or overlaps.'),
    ...toImplementationTodos('KMK.P22.i1.v9y-investigate-models', investigateModels, modelInvestigation,
        'Separate the parts and explain which tiles, cubes, faces or edges met and where.'),
    ...toImplementationTodos('KMK.P22.i1.g3t-compare-volumes', compareVolumes, unitCubeVolumeComparison,
        'Count the cubes in each solid and compare their volumes, allowing equal volumes.'),
    ...toImplementationTodos('KMK.P22.i1.d9e-resize-on-grid', resizeOnGrid, planeGridResizing,
        'Draw the resized outline from a marked point with proportional corresponding lengths.'),
    ...toImplementationTodos('KMK.P22.i1.d9e-reflect-on-grid', reflectOnGrid, planeGridMotions,
        'Draw the mirror image with corresponding vertices equally distant from the given axis.'),
    ...toImplementationTodos('KMK.P22.i1.y6u-explain-reflection', explainReflection, reflectionSymmetryExplanation,
        'Explain how reflection across the axis takes the whole figure onto itself.'),
    ...toImplementationTodos('KMK.P22.i1.v7d-recognize-pattern-motion', recognizePatternMotion, motifTransformations,
        'Identify the slide, turn or flip connecting the selected neighboring motifs.'),
    ...toImplementationTodos('KMK.P22.i1.v7d-describe-pattern-motion', describePatternMotion, motifTransformations,
        'Give the displacement, center and angle of rotation, or mirror line that maps one copy to the next.'),

    // Data and chance
    ...toImplementationTodos('KMK.P22.i1.b7a-plan-survey', planSurvey, primarySurveyPlanning,
        'Choose respondents, phrase the survey question and specify how to record comparable responses.'),
    ...toImplementationTodos('KMK.P22.i1.b7a-record-results', recordResults, primaryObservationRecords,
        'Complete one row per trial in order, retaining repeated values.'),
    ...toImplementationTodos('KMK.P22.i1.v9e-construct-table', constructTable, primaryFrequencyTables,
        'Create a headed table from category totals and check the counts.'),
    ...toImplementationTodos('KMK.P22.i1.v9e-read-table', readTable, primaryFrequencyTables,
        'Locate the requested category and read its frequency under the appropriate heading.'),
    ...toImplementationTodos('KMK.P22.i1.v9e-digital-display', digitalDisplay, digitalFrequencyDisplays,
        'Specify the data selection and labels, then produce the corresponding table or graph.'),
    ...toImplementationTodos('KMK.P22.i1.h6p-compare-frequencies', compareFrequencies, primaryChartComparison,
        'Retrieve both category counts from the chart and calculate the requested difference.'),
    ...toImplementationTodos('KMK.P22.i1.h6p-interpret-data', interpretData, primaryDisplayReasoning,
        'Support a contextual conclusion with displayed counts and limit it to the observed group.'),
    ...toImplementationTodos('KMK.P22.i1.h6p-critique-scale', critiqueScale, primaryDisplayReasoning,
        'Explain how the truncated baseline changes the impression and propose a fairer display.'),
    ...toImplementationTodos('KMK.P22.i1.g9x-count-combinations', countCombinations, primarySystematicCounting,
        'Organize every possible combination without repetitions and report the total.')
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

const everydayMeasureBenchmarks = defineOntologyPackage({
    id: 'everyday-measure-benchmarks',
    description: 'Relate a familiar object or event to a typical magnitude or to a standard unit.',
    changes: [{dimension: 'Area', entities: ['MeasurementBenchmark']}]
});

const measurementUnitChoice = defineOntologyPackage({
    id: 'measurement-unit-choice',
    description: 'Choose a repeatable unit and an appropriate scale for a given measuring purpose.',
    changes: [
        {dimension: 'Area', entities: ['MeasurementUnitSelection']},
        {dimension: 'Scope', entities: ['NonstandardUnit', 'StandardUnit']}
    ]
});

export const ontologyTodos: OntologyTodo[] = [
    toOntologyTodo('KMK.P22.i1.v2g', 'Identify standard units', standardUnitIdentification,
        'Associate units with monetary value, length, duration, capacity or mass without a supplied conversion.'),
    toOntologyTodo('KMK.P22.i1.f3r', 'Express a measure in mixed units', mixedUnitMeasureNotation,
        'Relate a decimal measure and its single-unit equivalent to a mixed measure, such as 2.5 km = 2,500 m = 2 km 500 m.'),
    toOntologyTodo('KMK.P22.i1.b7u', 'Represent a standard unit', everydayMeasureBenchmarks,
        'Choose an object or event close to one given unit and explain the association.'),
    toOntologyTodo('KMK.P22.i1.b7u', 'Use everyday benchmarks', everydayMeasureBenchmarks,
        'Use a typical door height or lesson duration to judge a related claim about size or time.'),
    toOntologyTodo('KMK.P22.i1.x2f', 'Choose a repeatable unit', measurementUnitChoice,
        'Decide when uniform informal units suffice and when measurements require a shared standard.'),
    toOntologyTodo('KMK.P22.i1.x3y', 'Select a practical measurement scale', measurementUnitChoice,
        'Choose a unit suited to the magnitude and precision needed for length, duration, mass or capacity.')
];

export const beyondScope: BeyondScopeEntry[] = [
    {
        standardId: 'KMK.P22.i1.c7u',
        title: 'Fluency in written algorithms',
        description: 'Static exercises cannot establish speed, effort or sustained fluency over repeated attempts.'
    },
    {
        standardId: 'KMK.P22.i1.e9u',
        title: 'Automatic recall of basic facts',
        description: 'A written answer cannot distinguish immediate recall of a number bond, sum or product from calculation.'
    },
    {
        standardId: 'KMK.P22.i1.x3y',
        title: 'Physical handling of measuring instruments',
        description: 'A reading cannot show the learner aligning a tape, timing an event, taring a scale or handling liquid.'
    },
    {
        standardId: 'KMK.P22.i1.b7a',
        title: 'Collect data in person',
        description: 'A static record cannot establish that the learner gathered responses or conducted an observation or experiment.'
    },
    {
        standardId: 'KMK.P22.i1.v9e',
        title: 'Operate live software independently',
        description: 'A finished display cannot establish which actions the learner performed in a running application.'
    }
];

export const equivalentTargets: TargetEquivalence[] = [];
