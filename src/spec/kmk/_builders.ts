import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder from '../../lib/dataset-permutation-builder.ts';

// A factory gives each source its own builder. Only complete competencies are shared.
// Primary tasks that recur at a secondary stage
export const unitPairs = [
    [Area.UnitMagnitudeScaling, Scope.KilometerScale, Scope.MeterScale],
    [Area.UnitMagnitudeScaling, Scope.MeterScale, Scope.CentimeterScale],
    [Area.UnitMagnitudeScaling, Scope.KilogramScale, Scope.GramScale],
    [Area.UnitMagnitudeScaling, Scope.VolumeMeasurement, Scope.LiquidVolumes, Scope.LiterScale, Scope.MilliliterScale],
    [Area.UnitFactorScaling, Scope.HourIntervals, Scope.MinuteIntervals],
    [Area.UnitFactorScaling, Scope.MinuteIntervals, Scope.SecondIntervals]
];

export const convertMeasures = () => new DatasetPermutationBuilder()
    .addLabels([Ability.ProcedureExecution])
    .applyLabelVariants(unitPairs)
    .applyLabelVariants([[Scope.IntegerNumbers], [Scope.DecimalNumbers]]);

export const measureTiles = [Area.AreaCalculation, Area.Iteration, Area.Square, Scope.TileScale, Scope.IntegerNumbers];

export const countSquares = () => new DatasetPermutationBuilder()
    .addLabels([...measureTiles, Ability.ProcedureExecution])
    .applyLabelVariants([[], [Scope.SquareCentimeterScale], [Scope.SquareMeterScale]]);

export const measureCubes = [Area.Cube, Area.MeasuringVolume, Scope.CubeScale];

export const countCubes = () => new DatasetPermutationBuilder()
    .addLabels([...measureCubes, Area.Numeration, Scope.IntegerNumbers, Ability.ProcedureExecution])
    .applyLabelVariants([[], [Scope.CubicCentimeterScale]]);

export const estimateWithReference = () => new DatasetPermutationBuilder()
    .addLabels([Area.Estimation, Ability.ProcedureExecution])
    .applyLabelVariants([
        [Area.MeasuringLength, Scope.CentimeterScale],
        [Area.MeasuringLength, Scope.MeterScale],
        [Area.MeasuringWeight, Scope.GramScale],
        [Area.MeasuringWeight, Scope.KilogramScale],
        [Area.MeasuringVolume, Scope.LiquidVolumes, Scope.LiterScale]
    ]);

// A learner supplies a familiar reference here. The pictured reference above gives its size.
export const benchmarkMeasures = [
    [Area.MeasuringLength, Scope.MeterScale], [Area.MeasuringTime, Scope.MinuteIntervals],
    [Area.MeasuringWeight, Scope.KilogramScale], [Area.MeasuringVolume, Scope.LiquidVolumes, Scope.LiterScale]
];
export const checkWithBenchmark = () => new DatasetPermutationBuilder()
    .addLabels([Area.Estimation, Ability.PlausibilityEvaluation])
    .applyLabelVariants(benchmarkMeasures);

// Each task contrasts two scales for the same quantity.
export const practicalUnitPairs = [
    [Area.MeasuringLength, Scope.MeterScale, Scope.CentimeterScale],
    [Area.MeasuringTime, Scope.HourIntervals, Scope.MinuteIntervals],
    [Area.MeasuringWeight, Scope.KilogramScale, Scope.GramScale],
    [Area.MeasuringVolume, Scope.LiquidVolumes, Scope.LiterScale, Scope.MilliliterScale]
];

export const numberPattern = (area: Area, ability: Ability) => new DatasetPermutationBuilder()
    .addLabels([area, Scope.ArabicNumerals, Scope.Base10, ability])
    .applyLabelVariants([[Area.Addition], [Area.Multiplication]]);

export const extendNumbers = () => numberPattern(Area.PatternGeneration, Ability.ProcedureExecution);

export const planSurvey = () => new DatasetPermutationBuilder().addLabels([
    Area.StatisticalQuestion, Area.SampleSurvey, Area.StatisticalVariable,
    Ability.ProcedureComposition, Ability.TextualArticulation
]);

export const recordResults = () => new DatasetPermutationBuilder()
    .addLabels([Area.StatisticalVariable, Scope.DataTable, Ability.InformationExtraction, Ability.Formalization]);

export const countCombinations = () => new DatasetPermutationBuilder().addLabels([
    Area.ExhaustiveEnumeration, Area.FiniteSetCardinality, Ability.ProcedureExecution, Ability.VisualArticulation
]);

// Number and operations

// 1.1 — Quantities relative to zero and parts of a unit
export const interpretDirectedQuantity = () => new DatasetPermutationBuilder()
    .addLabels([Area.SignNotation, Scope.NumbersWithNegatives, Scope.RationalNumbers, Ability.Interpretation]);
export const recordDirectedQuantity = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.SignNotation, Scope.NumbersWithNegatives, Scope.RationalNumbers, Ability.Formalization,
        Ability.TextualReception
    ]);
export const referenceZero = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.Zero, Scope.NumbersWithZero, Scope.RationalNumbers, Ability.Interpretation, Ability.TextualArticulation
    ]);
export const useCountsAndParts = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.IntegerNotation, Area.FractionNotation, Scope.IntegerNumbers, Scope.FractionNumbers,
        Scope.NumbersWithoutNegatives, Ability.Formalization, Ability.TextualReception
    ]);

// 1.3 — Meanings of operations
export const directedSum = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AbsoluteNumberMagnitude, Area.Addition, Scope.Numberline, Scope.NumbersWithNegatives,
        Scope.RationalNumbers, Ability.ProcedureUnderstanding
    ]);
export const subtractionMove = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.Addition, Area.InverseElement, Area.Subtraction, Scope.NumbersWithNegatives, Scope.RationalNumbers,
        Ability.ProcedureUnderstanding
    ]);
export const partitionProduct = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.Division, Area.FractionDenominatorInterpretation, Area.FractionNumeratorInterpretation,
        Area.Multiplication, Scope.EqualShares, Scope.FractionNumbers, Ability.Interpretation
    ]);
const fractionDivisionInputs = [
    [Scope.FractionDividend, Scope.FractionDivisor], [Scope.FractionDividend, Scope.IntegerDivisor],
    [Scope.FractionDivisor, Scope.IntegerDividend]
];
export const interpretDivision = () => new DatasetPermutationBuilder()
    .addLabels([Area.Division, Scope.NumbersWithoutNegatives, Ability.Interpretation])
    .applyLabelVariants(fractionDivisionInputs);
const basicOperations = [[Area.Addition], [Area.Subtraction], [Area.Multiplication], [Area.Division]];
export const explainPartialSteps = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.ArithmeticEvaluation, Scope.RationalNumbers, Scope.MultiStep, Ability.ProcedureUnderstanding,
        Ability.TextualArticulation
    ])
    .applyLabelVariants(basicOperations);

// 1.4 — Factors and divisibility
export const factorPairs = () => new DatasetPermutationBuilder()
    .addLabels([Area.FactorsAndMultiples, Ability.ProcedureExecution])
    .applyUpperRangeVariants({through: 100});
export const divisibility = () => new DatasetPermutationBuilder()
    .addLabels([Area.FactorsAndMultiples, Area.PerfectDivisibility, Ability.ProcedureExecution])
    .applyUpperRangeVariants({through: 100});
export const primeOrComposite = () => new DatasetPermutationBuilder()
    .addLabels([Ability.ConceptClassification])
    .applyLabelVariants([[Area.PrimeNumbers], [Area.CompositeNumbers]])
    .applyUpperRangeVariants({through: 100});
export const commonFactor = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.GreatestCommonDivisor, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Ability.ProcedureExecution
    ]);
export const primeProduct = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.Factorization, Area.PrimeNumbers, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives,
        Ability.ProcedureExecution
    ]);

// 1.5 — Choosing a useful form
export const efficientForm = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.ArithmeticEvaluation, Scope.ConversionRepresentation, Scope.MultiStep, Scope.RationalNumbers,
        Ability.ProcedureExecution, Ability.ProcedureIdentification
    ])
    .applyLabelVariants([[Area.DecimalEquivalence], [Area.PercentageEquivalence]]);
export const powerOfTenEstimate = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericApproximation, Scope.IntegerExponent, Scope.ScientificExponentNotation,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([[Scope.PositiveExponent], [Scope.NegativeExponent]]);
export const chooseScientificForm = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.DecimalNotation, Area.Exponentiation, Scope.ScientificExponentNotation, Scope.IntegerExponent,
        Ability.ProcedureApplicability, Ability.Formalization, Ability.TextualReception
    ]);

// 1.6 — Calculating and interpreting signed changes
const signVariants = [[Scope.NumbersWithoutNegatives], [Scope.NumbersWithNegatives]];
export const runningScore = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.ArithmeticEvaluation, Scope.MultiStep, Ability.ProcedureExecution, Ability.ProcedureIdentification,
        Ability.TextualReception
    ])
    .applyLabelVariants([
        [Area.Addition, Area.CommutativeLaw], [Area.Addition, Area.AssociativeLaw],
        [Area.CommutativeLaw, Area.Multiplication], [Area.AssociativeLaw, Area.Multiplication],
        [Area.Addition, Area.DistributiveLaw, Area.Multiplication]
    ])
    .applyLabelVariants([[Scope.IntegerNumbers], [Scope.FractionNumbers], [Scope.DecimalNumbers]])
    .applyLabelVariants(signVariants);
export const signedStories = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.ArithmeticEvaluation, Scope.NumbersWithNegatives, Scope.RationalNumbers, Ability.ProcedureExecution,
        Ability.TextualReception
    ])
    .applyLabelVariants([
        ...basicOperations,
        ...fractionDivisionInputs.map(inputs => [Area.Division, Area.FractionNotation, ...inputs])
    ]);
export const operationStories = () => new DatasetPermutationBuilder()
    .addLabels([
        Scope.NumbersWithNegatives, Scope.RationalNumbers, Ability.ResultInterpretation, Ability.TextualArticulation
    ])
    .applyLabelVariants([[Area.Addition], [Area.Multiplication], [Area.Division]]);
export const changeStory = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.Subtraction, Scope.RationalNumbers, Scope.NumbersWithNegatives, Ability.ResultInterpretation,
        Ability.TextualArticulation
    ]);

// 1.7 — Why extend a number system?
export const needIntegers = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.OperationClosure, Area.NumberSystemRelations, Area.Subtraction, Scope.IntegerNumbers,
        Scope.NumbersWithNegatives, Scope.DisproofByCounterexample, Ability.DeductiveReasoning,
        Ability.TextualArticulation
    ]);
export const needFractions = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.OperationClosure, Area.NumberSystemRelations, Area.Division, Scope.RationalNumbers,
        Scope.IntegerDividend, Scope.IntegerDivisor, Scope.FractionQuotient, Scope.DisproofByCounterexample,
        Ability.DeductiveReasoning, Ability.TextualArticulation
    ]);

// 1.8 — Fractions and the reference whole
export const interpretPart = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.FractionDenominatorInterpretation, Area.FractionNotation, Area.FractionNumeratorInterpretation,
        Scope.EqualShares, Ability.Interpretation
    ])
    .applyLabelVariants([
        [Scope.HalfFractions, Scope.UnitFractions],
        ...[Scope.ThirdFractions, Scope.QuarterFractions, Scope.SixthFractions, Scope.EighthFractions]
            .flatMap(parts => [[parts, Scope.UnitFractions], [parts, Scope.NonUnitFractions]])
    ])
    .applyLabelVariants([[Area.Circle], [Area.Rectangle]]);
export const explainReferenceWhole = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.FractionNumeratorInterpretation, Area.FractionDenominatorInterpretation, Scope.FractionNumbers,
        Scope.EqualShares, Ability.Interpretation, Ability.TextualArticulation
    ])
    .applyLabelVariants([[Scope.SingleFrameOfReference], [Scope.MultipleFramesOfReference]]);
export const partsOfSeveral = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.FractionNumeratorInterpretation, Area.FractionDenominatorInterpretation, Scope.ImproperFractions,
        Scope.EqualShares, Ability.Interpretation, Ability.TextualArticulation
    ]);
export const relativeShare = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.FractionNumeratorInterpretation, Area.FractionDenominatorInterpretation, Area.ProportionalScaling,
        Scope.ProperFractions, Ability.Interpretation, Ability.TextualArticulation
    ]);

// 1.9 — Laws of arithmetic
export const regroupSums = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.Addition, Scope.NumbersWithNegatives, Scope.RationalNumbers, Ability.ProcedureExecution,
        Ability.ProcedureIdentification
    ])
    .applyLabelVariants([[Area.CommutativeLaw], [Area.AssociativeLaw]])
    .applyLabelVariants([[], [Area.InverseElement, Area.Subtraction]]);
export const simplifyProducts = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.Multiplication, Scope.NumbersWithNegatives, Scope.RationalNumbers, Ability.ProcedureExecution,
        Ability.ProcedureIdentification
    ])
    .applyLabelVariants([
        [Area.CommutativeLaw], [Area.AssociativeLaw], [Area.Addition, Area.DistributiveLaw],
        [Area.Division, Area.InverseElement], [Area.Addition, Area.DistributiveLaw, Area.Division]
    ]);

// 1.10 — Estimates and bounds
export const estimateFractionCalculation = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.FractionReferenceComparison, Area.NumericApproximation, Scope.FractionNumbers,
        Scope.SingleFrameOfReference, Ability.ProcedureExecution
    ])
    .applyLabelVariants([[Area.Addition], [Area.Subtraction]]);
export const boundResult = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.ArithmeticEvaluation, Area.NumericApproximation, Scope.MultiStep, Scope.RationalNumbers,
        Ability.PlausibilityEvaluation
    ]);

// 1.11 — Rounding for a purpose
export const roundForPurpose = () => new DatasetPermutationBuilder()
    .addLabels([
        Scope.Base10, Scope.ArabicNumerals, Ability.ProcedureApplicability, Ability.ProcedureExecution,
        Ability.TextualReception, Ability.TextualArticulation
    ])
    .applyLabelVariants([
        [Area.IntegerRounding, Scope.IntegerNumbers], [Area.DecimalRounding, Scope.DecimalNumbers]
    ]);

// 1.12 — Interpreting and checking a result
export const interpretRemainder = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.Division, Area.ImperfectDivisibility, Area.Modulo, Scope.MultiStep, Ability.ResultInterpretation,
        Ability.TextualReception
    ]);
export const withOrWithoutContext = [[], [Ability.TextualReception]];
export const checkAndInterpret = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.ArithmeticEvaluation, Scope.RationalNumbers, Ability.CorrectnessEvaluation, Ability.ResultInterpretation,
        Ability.TextualArticulation
    ])
    .applyLabelVariants(withOrWithoutContext);

// 1.13 — Inverse operations
export const reverseDivision = () => new DatasetPermutationBuilder()
    .addLabels([Area.Division, Area.Multiplication, Scope.NumbersWithoutNegatives, Ability.ProcedureUnderstanding])
    .applyLabelVariants(fractionDivisionInputs);
export const reverseAddition = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.Addition, Area.Subtraction, Scope.RationalNumbers, Ability.ProcedureUnderstanding,
        Ability.TextualArticulation
    ]);
export const undoOperation = () => new DatasetPermutationBuilder()
    .addLabels([Area.Equation, Scope.RationalNumbers, Ability.ProcedureInversion])
    .applyLabelVariants([[Area.Addition, Area.Subtraction], [Area.Multiplication, Area.Division]]);

// 1.14 — Percentages and interest
export const findPart = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.PercentageEquivalence, Area.PercentageRateApplication, Area.ProportionalScaling,
        Scope.NumbersWithoutNegatives, Scope.RationalNumbers, Ability.ProcedureExecution
    ]);
export const findWhole = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.PercentageEquivalence, Area.PercentageRateApplication, Area.ProportionalScaling,
        Scope.NumbersWithoutNegatives, Scope.RationalNumbers, Ability.ProcedureInversion
    ]);
export const rateFromChange = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.PercentageRateDetermination, Area.ProportionalScaling, Area.Subtraction, Scope.MultiStep,
        Scope.NumbersWithoutNegatives, Scope.RationalNumbers, Ability.ProcedureExecution, Ability.TextualReception
    ])
    .applyLabelVariants([[], [Area.AbsoluteNumberMagnitude]]);
export const justifyShare = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.PercentageRateApplication, Area.PercentageEquivalence, Area.ProportionalScaling, Scope.RationalNumbers,
        Scope.NumbersWithoutNegatives, Scope.BarModel, Ability.Interpretation, Ability.TextualArticulation
    ]);

// 1.15 — Powers and roots
export const evaluatePowers = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.ArithmeticExpression, Area.Exponentiation, Scope.IntegerExponent, Scope.ArabicNumerals,
        Scope.TwoOperands, Ability.ProcedureExecution
    ]);
export const evaluateRoots = () => new DatasetPermutationBuilder()
    .addLabels([Area.Root, Area.RootIndex, Scope.IntegerNumbers, Ability.ProcedureExecution]);
export const explainPower = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.Exponentiation, Area.PowerBase, Area.Exponent, Scope.PositiveExponent, Scope.IntegerExponent,
        Ability.Interpretation, Ability.TextualArticulation
    ]);
export const explainRoot = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.Root, Area.RootIndex, Area.Exponentiation, Scope.IntegerNumbers, Ability.Interpretation,
        Ability.TextualArticulation
    ]);

// 1.17 — Written algorithms
const writtenOperations = [
    Area.AdditionStandardAlgorithm, Area.SubtractionStandardAlgorithm,
    Area.MultiplicationStandardAlgorithm, Area.DivisionStandardAlgorithm
];
export const writtenCalculation = () => new DatasetPermutationBuilder()
    .addLabels([Scope.ArabicNumerals, Scope.Base10, Scope.NumbersWithoutNegatives, Ability.ProcedureExecution])
    .applyLabelVariants([
        ...writtenOperations.map(operation => operation === Area.DivisionStandardAlgorithm
            ? [operation, Scope.IntegerNumbers, Scope.MultipleDigitDividend]
            : [operation, Scope.IntegerNumbers, Scope.NumbersSmaller1000000, Scope.TwoOperands]),
        ...writtenOperations.map(operation => [operation, Scope.DecimalNumbers, Scope.MultipleDigitLargestOperand])
    ]);
export const selectAndDescribe = () => new DatasetPermutationBuilder()
    .addLabels([Scope.Base10, Scope.DecimalNumbers, Ability.ProcedureApplicability, Ability.TextualArticulation])
    .applyLabelVariants(writtenOperations.map(operation => [operation]));

// Quantities and measurement

// 2.1 — Iterating a unit
export const iterateLengthUnit = () => new DatasetPermutationBuilder()
    .addLabels([Area.MeasuringLength, Scope.IntegerNumbers, Ability.ProcedureExecution])
    .applyUpperRangeVariants({through: 20});
export const fractionalPacking = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.MeasuringVolume, Area.Multiplication, Area.RectangularPrism, Area.VolumeCalculation, Scope.CubeScale,
        Scope.FractionNumbers, Ability.ProcedureExecution
    ]);
export const contextualIteration = () => new DatasetPermutationBuilder()
    .addLabels([Area.Iteration, Area.UnitScaleRelation, Ability.ProcedureExecution, Ability.TextualReception])
    .applyLabelVariants([
        [Area.MeasuringLength, Scope.SegmentScale], [Area.AreaCalculation, Area.Square, Scope.TileScale],
        [Area.MeasuringVolume, Area.Cube, Scope.CubeScale]
    ]);

// 2.2 — Choosing and converting measures
export const chooseMeasurementUnit = () => new DatasetPermutationBuilder()
    .addLabels([Area.UnitScaleRelation, Ability.ProcedureApplicability, Ability.TextualArticulation])
    .applyLabelVariants([
        ...practicalUnitPairs,
        [Scope.Euro, Scope.MajorDenomination, Scope.HundredthDenomination],
        [Scope.SquareMeterScale, Scope.SquareCentimeterScale],
        [Area.MeasuringVolume, Scope.CubicMeterScale, Scope.CubicCentimeterScale],
        [Area.Angle, Scope.DegreeScale, Scope.FractionNumbers]
    ]);

export const poweredUnits = () => new DatasetPermutationBuilder()
    .addLabels([Area.UnitMagnitudeScaling, Area.UnitDimensionality, Ability.ProcedureExecution])
    .applyLabelVariants([
        [Scope.SquareMeterScale, Scope.SquareCentimeterScale], [Scope.CubicMeterScale, Scope.CubicCentimeterScale]
    ]);
export const convertCurrency = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.UnitMagnitudeScaling, Scope.Euro, Scope.MajorDenomination, Scope.HundredthDenomination,
        Ability.ProcedureExecution
    ]);
export const convertTurn = () => new DatasetPermutationBuilder()
    .addLabels([Area.UnitConversion, Area.Angle, Scope.DegreeScale, Scope.FractionNumbers, Ability.ProcedureExecution]);

// 2.4 — Plane measures
export const rectangleArea = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AreaCalculation, Area.Multiplication, Area.Rectangle, Scope.TwoOperands, Ability.ProcedureExecution
    ])
    .applyLabelVariants(withOrWithoutContext);
export const polygonPerimeter = () => new DatasetPermutationBuilder()
    .addLabels([Area.PerimeterCalculation, Scope.IntegerNumbers, Ability.ProcedureExecution])
    .applyLabelVariants([[Area.Triangle], [Area.Addition, Area.Equation, Area.Rectangle]]);
export const triangleArea = () => new DatasetPermutationBuilder()
    .addLabels([Area.AreaCalculation, Ability.ProcedureExecution])
    .applyLabelVariants([
        [Area.RightTriangle, Area.ShapeSynthesis, Ability.SpatialGeneration],
        [Area.AcuteTriangle, Area.ShapeDecomposition, Ability.VisualDecomposition],
        [Area.ObtuseTriangle, Area.ShapeDecomposition, Ability.VisualDecomposition]
    ])
    .applyLabelVariants(withOrWithoutContext);
export const circleMeasures = () => new DatasetPermutationBuilder()
    .addLabels([Area.Circle, Area.Equation, Area.Pi, Ability.ProcedureExecution])
    .applyLabelVariants([[Area.AreaCalculation], [Area.CircumferenceCalculation]]);
export const rectilinearArea = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.Addition, Area.AreaCalculation, Area.Rectangle, Area.ShapeDecomposition, Ability.ProcedureExecution,
        Ability.VisualDecomposition
    ]);
export const compositeArea = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AreaCalculation, Area.Addition, Area.ShapeDecomposition, Area.Rectangle, Ability.ProcedureExecution,
        Ability.VisualDecomposition
    ])
    .applyLabelVariants([[Area.Triangle], [Area.HalfCircle, Area.Pi], [Area.Triangle, Area.HalfCircle, Area.Pi]]);
export const compositeBoundary = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.PerimeterCalculation, Area.Addition, Area.ShapeDecomposition, Area.Rectangle, Ability.ProcedureExecution,
        Ability.VisualDecomposition
    ])
    .applyLabelVariants([
        [], [Area.Triangle], [Area.HalfCircle, Area.Pi], [Area.Triangle, Area.HalfCircle, Area.Pi]
    ]);
export const measurePlaneDigitally = () => new DatasetPermutationBuilder()
    .addLabels([Scope.DigitalGeometryTool, Ability.ProcedureComposition, Ability.ProcedureExecution])
    .applyLabelVariants([
        [Area.AreaCalculation, Area.Rectangle], [Area.AreaCalculation, Area.Triangle],
        [Area.AreaCalculation, Area.Circle], [Area.PerimeterCalculation, Area.Rectangle],
        [Area.PerimeterCalculation, Area.Triangle], [Area.CircumferenceCalculation, Area.Circle]
    ]);

// 2.5 — Volume and exposed surface
export const prismVolume = () => new DatasetPermutationBuilder()
    .addLabels([Area.VolumeCalculation, Ability.ProcedureExecution])
    .applyLabelVariants([
        ...[Scope.IntegerNumbers, Scope.FractionNumbers].flatMap(numbers =>
            [Scope.ThreeOperands, Scope.TwoOperands].map(operands =>
                [Area.Equation, Area.Multiplication, Area.RectangularPrism, numbers, operands])),
        [Area.AreaCalculation, Area.Prism, Area.Triangle],
        [Area.AreaCalculation, Area.Prism, Area.Trapezoid]
    ])
    .applyLabelVariants(withOrWithoutContext);
const netSolids = [[Area.RectangularPrism], [Area.Prism, Area.Triangle], [Area.Pyramid]];
export const prismPyramidSurface = () => new DatasetPermutationBuilder()
    .addLabels([Area.SurfaceAreaCalculation, Scope.GeometricNet, Ability.ProcedureExecution])
    .applyLabelVariants(netSolids)
    .applyLabelVariants(withOrWithoutContext);
export const cylinderSurface = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.RightCircularCylinder, Area.SurfaceAreaCalculation, Area.CircumferenceCalculation, Area.Pi,
        Ability.ProcedureExecution
    ]);
export const joinedVolume = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.Addition, Area.ShapeDecomposition, Area.VolumeCalculation, Ability.ProcedureExecution,
        Ability.VisualDecomposition
    ])
    .applyLabelVariants([[Area.Cube], [Area.Prism]])
    .applyLabelVariants(withOrWithoutContext);
export const exposedFaces = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.Addition, Area.ShapeDecomposition, Area.SurfaceAreaCalculation, Ability.ProcedureExecution,
        Ability.VisualDecomposition
    ])
    .applyLabelVariants([
        [Area.AreaCalculation, Area.Prism, Area.Triangle], [Area.AreaCalculation, Area.Prism, Area.Trapezoid],
        [Area.Cube], [Area.Prism]
    ])
    .applyLabelVariants(withOrWithoutContext);

// 2.6 — Reading and evaluating measurements
export const readInstrumentLengths = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.MeasuringLength, Area.StatisticalVariable, Scope.CentimeterScale, Scope.IntegerNumbers,
        Scope.ObservedMeasurement, Ability.ProcedureExecution
    ]);
export const measureAngle = () => new DatasetPermutationBuilder()
    .addLabels([Area.AngleCalculation, Scope.DegreeScale, Scope.Protractor, Ability.ProcedureExecution]);
export const digitalReadings = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.MeasuringLength, Scope.ObservedMeasurement, Scope.LaserRuler, Scope.MeterScale,
        Ability.ProcedureExecution
    ]);
const measuredQuantities = [[Area.MeasuringLength, Scope.MeterScale], [Area.MeasuringWeight, Scope.KilogramScale]];
export const sourceExtraction = () => new DatasetPermutationBuilder()
    .addLabels([Scope.ProvidedMeasurement, Ability.InformationExtraction, Ability.RelevanceEvaluation])
    .applyLabelVariants(measuredQuantities);
export const computeWithData = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.UnitDimensionality, Scope.MultiStep, Ability.ProcedureComposition, Ability.ProcedureExecution
    ]);
export const evaluateMethod = () => new DatasetPermutationBuilder()
    .addLabels([Ability.ProcedureApplicability, Ability.TextualArticulation])
    .applyLabelVariants(measuredQuantities);
export const reportPrecision = () => new DatasetPermutationBuilder()
    .addLabels([Area.DecimalPrecision, Area.NumericApproximation, Ability.CorrectnessEvaluation])
    .applyLabelVariants([[Scope.ObservedMeasurement], [Scope.ProvidedMeasurement]]);
export const evaluateOutcome = () => new DatasetPermutationBuilder()
    .addLabels([Scope.ProvidedMeasurement, Ability.ResultInterpretation, Ability.PlausibilityEvaluation])
    .applyLabelVariants(measuredQuantities);

// 2.7 — Deriving lengths and angles
export const rightTriangleMeasure = () => new DatasetPermutationBuilder()
    .addLabels([Area.LengthCalculation, Area.PythagoreanTheorem, Area.RightTriangle, Scope.TwoDimensional])
    .applyLabelVariants([[Ability.ProcedureExecution], [Ability.ProcedureInversion]])
    .applyLabelVariants(withOrWithoutContext);
export const similarTriangleMeasure = () => new DatasetPermutationBuilder()
    .addLabels([Ability.ProcedureExecution, Ability.ProcedureIdentification])
    .applyLabelVariants([[Area.AATriangleSimilarity], [Area.SASTriangleSimilarity], [Area.SSSTriangleSimilarity]]);
export const angleRelations = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AngleCalculation, Area.Equation, Area.EquationSolving, Area.UnknownVariable, Scope.DegreeScale,
        Scope.MultiStep, Ability.Formalization, Ability.ProcedureExecution
    ])
    .applyLabelVariants([
        [Area.SupplementaryAngles], [Area.ComplementaryAngles], [Area.VerticalAngles], [Area.AdjacentAngles]
    ]);

// Patterns and functions

// 3.1 — Roles of a variable
const variableRoles = [[Area.UnknownVariable], [Area.GeneralizedVariable], [Area.VaryingVariable]];
export const useRoles = () => new DatasetPermutationBuilder()
    .addLabels([Ability.Formalization, Ability.TextualReception])
    .applyLabelVariants(variableRoles);
export const giveExamples = () => new DatasetPermutationBuilder()
    .addLabels([Ability.ConceptSpecification, Ability.TextualArticulation])
    .applyLabelVariants(variableRoles);

// 3.2 — Expressions in context
export const formExpression = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicExpression, Area.AlgebraicModeling, Scope.ArabicNumerals, Ability.Formalization,
        Ability.TextualReception
    ]);
export const rewriteExpression = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicEquivalence, Area.AlgebraicExpression, Scope.SymbolicAlgebraicRepresentation,
        Scope.VerbalAlgebraicRepresentation, Ability.ProcedureExecution, Ability.TextualReception
    ]);
export const interpretForms = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicEquivalence, Area.AlgebraicExpression, Scope.SymbolicAlgebraicRepresentation,
        Scope.VerbalAlgebraicRepresentation, Ability.Interpretation, Ability.TextualReception
    ]);

// 1.14 and 3.3 — Interest keeps the original principal. Linked changes use the previous result.
const applyRates = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.PercentageRateApplication, Area.ProportionalScaling, Scope.MultiStep, Scope.NumbersWithoutNegatives,
        Scope.RationalNumbers, Ability.ProcedureExecution, Ability.TextualReception
    ]);
export const linkedPercent = () => applyRates().addLabels([Scope.MultipleFramesOfReference]);
export const interestBalance = () => applyRates().addLabels([Scope.SingleFrameOfReference]);
export const explainInterest = () => interestBalance().addLabels([Ability.TextualArticulation]);
export const percentTool = () => applyRates().addLabels([Scope.Spreadsheet, Ability.Formalization]);

// 3.4 — Scale drawings
export const readScale = () => new DatasetPermutationBuilder()
    .addLabels([Area.ProportionalScaling, Area.SimilarityRelation, Ability.ProcedureExecution])
    .applyLabelVariants([[Area.LengthCalculation], [Area.AreaCalculation]]);
export const rescale = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.ProportionalScaling, Area.ShapeResizingConservation, Area.SimilarityRelation, Ability.VisualArticulation
    ]);
export const drawFromMeasures = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.ProportionalScaling, Area.ShapeResizingConservation, Area.SimilarityRelation, Ability.TextualReception,
        Ability.VisualArticulation
    ]);

// 3.5 — Translating between representations
export const modelLinear = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.AlgebraicModeling, Area.DependentVariable, Area.Equation,
        Area.IndependentVariable, Area.NumericFunction, Ability.Formalization, Ability.TextualReception
    ]);
export const tabulateAndPlot = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.Equation, Area.NumericFunction, Area.OrderedCoordinatePair, Area.PointPlotting,
        Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Scope.TabularAlgebraicRepresentation,
        Ability.Formalization, Ability.VisualArticulation
    ]);
const tableOrGraph = [
    [Scope.TabularAlgebraicRepresentation],
    [Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation]
];
export const recoverRule = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.AverageRateOfChange, Area.ConstantTerm, Area.Equation,
        Area.NumericFunction, Scope.SymbolicAlgebraicRepresentation, Ability.Formalization
    ])
    .applyLabelVariants(tableOrGraph);
export const putIntoWords = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.DependentVariable, Area.IndependentVariable, Area.NumericFunction, Scope.VerbalAlgebraicRepresentation,
        Ability.Interpretation, Ability.TextualArticulation, Ability.VisualReception
    ])
    .applyLabelVariants(tableOrGraph);
export const buildRecords = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Area.OrderedCoordinatePair, Scope.CartesianCoordinateSystem,
        Scope.GraphicalAlgebraicRepresentation, Scope.TabularAlgebraicRepresentation,
        Scope.VerbalAlgebraicRepresentation, Ability.TextualReception, Ability.VisualArticulation
    ])
    .applyLabelVariants([[], [Scope.DigitalGraphingTool]]);
export const transferRecords = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Area.OrderedCoordinatePair, Scope.CartesianCoordinateSystem,
        Scope.GraphicalAlgebraicRepresentation, Scope.TabularAlgebraicRepresentation, Ability.VisualArticulation,
        Ability.VisualReception
    ])
    .applyLabelVariants([[], [Scope.DigitalGraphingTool]]);

// 3.6 — Constant ratios and constant products
export const classifyDependence = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.DirectProportionalDependence, Area.InverseProportionalDependence, Scope.TabularAlgebraicRepresentation,
        Ability.ConceptClassification, Ability.TextualArticulation, Ability.TextualReception
    ]);

// 3.7 — Forming and solving a model
export const solveLinearStory = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicModeling, Area.Equation, Area.EquationSolving, Scope.ArabicNumerals, Scope.ExpressionOnOneSide,
        Scope.MultiStep, Scope.RationalNumbers, Scope.SingleVariable, Ability.Formalization,
        Ability.ProcedureExecution, Ability.TextualReception
    ]);
export const scaleMixture = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.ProportionalScaling, Area.RatioEquivalence, Scope.MultiStep, Scope.NumbersWithoutNegatives,
        Scope.RationalNumbers, Ability.ProcedureExecution, Ability.TextualReception
    ]);
export const modelInverse = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicModeling, Area.Equation, Area.InverseProportionalDependence, Ability.Formalization,
        Ability.ProcedureExecution, Ability.TextualReception
    ]);
export const useDigitalModel = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Scope.Spreadsheet, Scope.TabularAlgebraicRepresentation, Ability.Formalization,
        Ability.ProcedureExecution, Ability.TextualReception
    ])
    .applyLabelVariants([
        [Area.AffineExpressionDependence], [Area.DirectProportionalDependence], [Area.InverseProportionalDependence]
    ]);
export const solveByTrials = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.EquationSolving, Area.NumericSubstitution, Area.RelationSatisfaction,
        Scope.SingleVariable, Scope.TabularAlgebraicRepresentation, Ability.ProcedureExecution
    ])
    .applyLabelVariants([[], [Scope.Spreadsheet]]);
export const solveGraphically = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.EquationSolving, Area.IntersectionRelation, Area.NumericFunction,
        Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Scope.SingleVariable,
        Ability.ProcedureExecution, Ability.VisualArticulation
    ])
    .applyLabelVariants([[], [Scope.DigitalGraphingTool]]);
export const solveWithAlgebraTool = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.ConstraintTransformationLogic, Area.EquationSolving,
        Scope.DigitalAlgebraTool, Scope.SingleVariable, Scope.SymbolicAlgebraicRepresentation,
        Ability.ProcedureExecution
    ]);
export const compareMethods = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.EquationSolving, Scope.SingleVariable, Ability.ProcedureApplicability,
        Ability.TextualArticulation
    ]);

// 3.10 — Recognizing a linear function across representations
export const determineFeatures = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.AverageRateOfChange, Area.ConstantTerm, Area.NumericFunction,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants(tableOrGraph);
export const connectEquationLine = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.Equation, Area.NumericFunction, Scope.GraphicalAlgebraicRepresentation,
        Scope.SymbolicAlgebraicRepresentation, Ability.Interpretation
    ]);
export const linkValues = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.DependentVariable, Area.Equation, Area.IndependentVariable, Area.NumericFunction,
        Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Scope.TabularAlgebraicRepresentation,
        Ability.Interpretation, Ability.VisualReception
    ]);
export const identifyParameters = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.AverageRateOfChange, Area.ConstantTerm, Area.NumericFunction,
        Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation,
        Scope.SymbolicAlgebraicRepresentation, Scope.TabularAlgebraicRepresentation, Ability.Interpretation,
        Ability.VisualReception
    ]);

// 3.11 — Applying a supplied linear model
export const predictQuantity = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.NumericFunction, Area.NumericSubstitution,
        Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution, Ability.ResultInterpretation,
        Ability.TextualReception
    ]);
export const recoverFunctionInput = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.EquationSolving, Area.NumericFunction,
        Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureInversion, Ability.ResultInterpretation,
        Ability.TextualReception
    ]);

// 3.13 — Meaning of a rate and intercept
export const interpretSlope = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.AverageRateOfChange, Area.ConstantTerm, Area.NumericFunction,
        Ability.Interpretation
    ])
    .applyLabelVariants([...tableOrGraph, [Area.FunctionValueAtZero, Scope.SymbolicAlgebraicRepresentation]]);

// 3.14 — Inventing a context from the rule
export const inventSituation = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.AverageRateOfChange, Area.ConstantTerm, Area.NumericFunction,
        Scope.SymbolicAlgebraicRepresentation, Scope.VerbalAlgebraicRepresentation, Ability.ConceptSpecification,
        Ability.TextualArticulation
    ]);

// Space and shape

// 4.1 — Geometry in the environment
export const idealize = () => new DatasetPermutationBuilder()
    .addLabels([Area.GeometricIdealization, Ability.ConceptSpecification, Ability.RelevanceEvaluation])
    .applyLabelVariants([
        [Area.RightCircularCylinder, Area.VolumeCalculation], [Area.AreaCalculation, Area.Rectangle]
    ]);
export const nameFeatures = () => new DatasetPermutationBuilder()
    .addLabels([Area.GeometricIdealization, Area.ShapeNaming, Ability.VisualRecognition])
    .applyLabelVariants([
        [Area.Point], [Area.Line], [Area.LineSegment], [Area.Angle], [Area.Plane], [Area.Prism], [Area.Cylinder]
    ]);
const linePositions = [[Area.ParallelismRelation], [Area.PerpendicularityRelation], [Area.IntersectionRelation]];
export const describeRelations = () => new DatasetPermutationBuilder()
    .addLabels([Area.GeometricIdealization, Ability.SpatialInterpretation, Ability.TextualArticulation])
    .applyLabelVariants(linePositions);

// 4.2 — Predicting motion
const rigidMotions = [[Area.Rotation], [Area.Reflection], [Area.Translation]];
export const predictPlane = () => new DatasetPermutationBuilder()
    .addLabels([Scope.TwoDimensional, Ability.SpatialImagination, Ability.TextualArticulation])
    .applyLabelVariants(rigidMotions);
export const predictSpace = () => new DatasetPermutationBuilder()
    .addLabels([Scope.ThreeDimensional, Ability.SpatialImagination, Ability.TextualArticulation])
    .applyLabelVariants(rigidMotions);

// 4.3 — Coordinate images
export const plotPolygons = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.Polygon, Area.ShapePlotting, Scope.CartesianCoordinateSystem, Scope.RationalNumbers,
        Ability.VisualArticulation
    ])
    .applyLabelVariants(signVariants)
    .applyLabelVariants(withOrWithoutContext);
export const plotRigid = () => new DatasetPermutationBuilder()
    .addLabels([Scope.TwoDimensional, Ability.SpatialGeneration, Ability.VisualArticulation])
    .applyLabelVariants(rigidMotions);
export const plotDilation = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.ShapePlotting, Area.Dilation, Scope.CartesianCoordinateSystem, Ability.SpatialGeneration,
        Ability.VisualArticulation
    ]);
export const plotDigitally = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.ShapePlotting, Scope.CartesianCoordinateSystem, Scope.DigitalGeometryTool, Ability.VisualArticulation,
        Ability.ProcedureComposition
    ])
    .applyLabelVariants([...rigidMotions, [Area.Dilation]]);

// 4.4 — Nets and models
export const drawNet = () => new DatasetPermutationBuilder()
    .addLabels([Area.ShapeDecomposition, Scope.GeometricNet, Ability.VisualArticulation])
    .applyLabelVariants(netSolids)
    .applyLabelVariants(withOrWithoutContext);
export const identifyNet = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.ShapeDecomposition, Scope.GeometricNet, Ability.SpatialInterpretation, Ability.ConceptClassification
    ])
    .applyLabelVariants(netSolids);
export const constructModel = () => new DatasetPermutationBuilder()
    .addLabels([Area.ShapeSynthesis, Scope.ThreeDimensional, Ability.SpatialGeneration])
    .applyLabelVariants([[Area.Prism], [Area.Pyramid]])
    .applyLabelVariants([[Scope.GeometrySticks], [Scope.DigitalGeometryTool]]);
const prismOrPyramid = [[Area.Prism], [Area.Pyramid]];
export const identifyModel = () => new DatasetPermutationBuilder()
    .addLabels([Area.ShapeNaming, Scope.ThreeDimensional, Ability.VisualRecognition])
    .applyLabelVariants(prismOrPyramid);

// 4.5 — Classifying shapes
export const quadrilaterals = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.ShapeSubsumption, Scope.ShapeAttributes, Ability.ConceptClassification, Ability.VisualRecognition
    ])
    .applyLabelVariants([[Area.Rhombus], [Area.Rectangle], [Area.Square]]);
export const classifyAngles = () => new DatasetPermutationBuilder()
    .addLabels([Area.ShapeClassification, Area.Angle, Scope.DegreeScale, Ability.ConceptClassification]);
export const classifyTriangles = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.Triangle, Area.ShapeClassification, Scope.ShapeAttributes, Ability.ConceptClassification,
        Ability.TextualArticulation
    ]);
export const classifyBySides = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.ShapeClassification, Scope.ShapeAttributes, Ability.ConceptClassification,
        Ability.VisualRecognition, Ability.TextualArticulation
    ])
    .applyLabelVariants([
        [Area.Parallelogram, Area.ParallelismRelation],
        [Area.Trapezoid, Area.ParallelismRelation],
        [Area.Kite]
    ]);
export const classifySolids = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.ShapeClassification, Scope.ShapeAttributes, Scope.ThreeDimensional, Ability.ConceptClassification
    ])
    .applyLabelVariants([[Area.Prism], [Area.Pyramid], [Area.Cylinder], [Area.Cone], [Area.Sphere]]);

// 4.6 — Symmetry, congruence and position
export const symmetry = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.Reflection, Area.Rotation, Area.SymmetryRelation, Ability.SpatialInterpretation,
        Ability.TextualArticulation
    ])
    .applyLabelVariants([[Area.Rectangle], [Area.Parallelogram], [Area.Trapezoid], [Area.RegularPolygon]]);
export const congruent = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.CongruenceRelation, Area.GeometricTransformations, Scope.TwoDimensional, Ability.ConceptClassification,
        Ability.SpatialInterpretation
    ]);
export const describeCongruence = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.CongruenceRelation, Scope.TwoDimensional, Ability.SpatialGeneration, Ability.TextualArticulation
    ])
    .applyLabelVariants([...rigidMotions, [Area.Reflection, Area.Rotation, Area.Translation]]);
export const lineRelations = () => new DatasetPermutationBuilder()
    .addLabels([Area.ShapeClassification, Scope.ShapeAttributes, Ability.ConceptClassification])
    .applyLabelVariants([[Area.ParallelismRelation], [Area.PerpendicularityRelation]]);
export const describePosition = () => new DatasetPermutationBuilder()
    .addLabels([Area.Line, Ability.SpatialInterpretation, Ability.TextualArticulation])
    .applyLabelVariants(linePositions);

// 4.7 — Use the measures from 2.7 in both strands. A construction also needs a verifiable trace.
const constructionTools = [[Scope.Straightedge, Scope.Compass], [Scope.DigitalGeometryTool]];
export const constructPythagoras = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.PythagoreanTheorem, Area.RightTriangle, Ability.SpatialGeneration, Ability.VisualArticulation,
        Ability.ProcedureUnderstanding
    ])
    .applyLabelVariants(constructionTools);
export const constructSimilarity = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.SimilarityRelation, Area.Triangle, Ability.SpatialGeneration, Ability.VisualArticulation,
        Ability.ProcedureUnderstanding
    ])
    .applyLabelVariants(constructionTools);

// 4.8 — Drawing to measurements and constructing from constraints
export const measuredDrawing = () => new DatasetPermutationBuilder()
    .addLabels([Ability.VisualArticulation])
    .applyLabelVariants([
        [Area.LinearShapeDrawing, Area.Triangle, Scope.DigitalGeometryTool, Scope.ProvidedMeasurement],
        [Area.LinearShapeDrawing, Area.Triangle, Scope.PhysicalRuler, Scope.Protractor, Scope.ProvidedMeasurement],
        [Area.LinearShapeDrawing, Area.ParallelismRelation, Area.Polygon, Scope.DigitalGeometryTool],
        [Area.LinearShapeDrawing, Area.ParallelismRelation, Area.Polygon, Scope.PhysicalRuler, Scope.Protractor],
        [Area.Circle, Area.CircularShapeDrawing, Scope.DigitalGeometryTool, Scope.ProvidedMeasurement],
        [Area.Circle, Area.CircularShapeDrawing, Scope.Compass, Scope.PhysicalRuler, Scope.ProvidedMeasurement]
    ]);
export const classicalConstruction = () => new DatasetPermutationBuilder()
    .addLabels([Area.StraightedgeAndCompassConstruction, Ability.ProcedureExecution, Ability.VisualArticulation])
    .applyLabelVariants([
        [Area.CongruenceRelation, Area.LineSegment], [Area.Angle, Area.CongruenceRelation],
        [Area.Line, Area.PerpendicularityRelation], [Area.Line, Area.ParallelismRelation, Area.Point],
        [Area.LineSegment, Area.PerpendicularBisectorTheorem, Area.PerpendicularityRelation],
        [Area.LineSegment, Area.SegmentBisection], [Area.Angle, Area.AngleBisection]
    ])
    .applyLabelVariants(constructionTools);

// Data and chance

// 5.1 — Reading survey results
const frequencyMeasures = [[Area.FrequencyDistribution], [Area.RelativeFrequency]];
export const readStudyTable = () => new DatasetPermutationBuilder()
    .addLabels([Scope.TwoWayTable, Ability.Interpretation])
    .applyLabelVariants(frequencyMeasures);
export const identifyDepartures = () => new DatasetPermutationBuilder()
    .addLabels([Area.EmpiricalDistributionShape, Area.StatisticalOutlier, Ability.Interpretation]);
export const analyzeOutput = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.StatisticalVariable, Area.FrequencyDistribution, Ability.InformationExtraction,
        Ability.ResultInterpretation
    ])
    .applyLabelVariants([[Scope.DataTable, Scope.Spreadsheet], [Scope.BarGraph, Scope.StatisticalTool]]);

// 5.2 — Simulation with a supplied stream of random digits
export const runSimulation = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.MonteCarloEstimation, Area.RandomExperiment, Area.RelativeFrequency, Area.SamplingSimulation,
        Scope.SimulationEvidence, Ability.ProcedureExecution
    ]);
export const compareRuns = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.SamplingSimulation, Area.MonteCarloEstimation, Area.RelativeFrequency, Scope.SimulationEvidence,
        Ability.HypothesisValidation, Ability.TextualArticulation
    ]);
export const organizePairedData = () => new DatasetPermutationBuilder()
    .addLabels([Scope.TwoWayTable, Ability.VisualArticulation])
    .applyLabelVariants(frequencyMeasures);
const barScales = [
    [Scope.StepsOf1], [Scope.EvenNumbers, Scope.StepsOf2], [Scope.MultiplesOf5, Scope.StepsOf5],
    [Scope.MultiplesOf10, Scope.StepsOf10]
];
export const sortAndGraph = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.FrequencyDistribution, Scope.BarGraph, Scope.IntegerNumbers, Ability.VisualArticulation,
        Ability.ConceptClassification
    ])
    .applyLabelVariants(barScales);
export const digitalRecords = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.StatisticalVariable, Area.FrequencyDistribution, Scope.Spreadsheet, Scope.DataTable, Scope.BarGraph,
        Ability.Formalization, Ability.VisualArticulation
    ]);

// 5.5 — Center and spread
export const interpretCenter = () => new DatasetPermutationBuilder()
    .addLabels([Ability.Interpretation, Ability.ProcedureExecution])
    .applyLabelVariants([[Area.ArithmeticMean], [Area.Median]]);
export const extremesRange = () => new DatasetPermutationBuilder()
    .addLabels([Area.DataRange, Area.NumericOrder, Ability.ProcedureExecution, Ability.Interpretation]);

// 5.6 — Making and interpreting displays
export const drawBars = () => new DatasetPermutationBuilder()
    .addLabels([Area.FrequencyDistribution, Scope.BarGraph, Scope.IntegerNumbers, Ability.VisualArticulation])
    .applyLabelVariants(barScales);
export const readBars = () => new DatasetPermutationBuilder()
    .addLabels([Area.FrequencyDistribution, Scope.BarGraph, Scope.IntegerNumbers, Ability.Interpretation])
    .applyLabelVariants(barScales);
export const drawSectors = () => new DatasetPermutationBuilder()
    .addLabels([Area.RelativeFrequency, Scope.PieChart, Ability.VisualArticulation]);
export const drawSeries = () => new DatasetPermutationBuilder()
    .addLabels([Area.StatisticalVariable, Scope.TimeSeriesPlot, Ability.VisualArticulation]);
export const readSectors = () => new DatasetPermutationBuilder()
    .addLabels([Area.RelativeFrequency, Scope.PieChart, Ability.Interpretation]);
export const readSeries = () => new DatasetPermutationBuilder()
    .addLabels([Area.StatisticalVariable, Scope.TimeSeriesPlot, Ability.Interpretation]);

// 5.7 — Judging how a chart frames a claim
export const critiqueFraming = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.FrequencyDistribution, Area.DisplayReferenceValue, Scope.BarGraph, Scope.IntegerNumbers, Ability.BiasDetection,
        Ability.IntentIdentification, Ability.TextualArticulation
    ]);

// 5.8 — Chance in everyday accounts
export const specifyRandomEvent = () => new DatasetPermutationBuilder()
    .addLabels([Area.RandomExperiment, Area.ProbabilityEvent, Area.SampleSpace, Ability.TextualArticulation]);

// 5.9 — Estimates from observed trials
export const observedRate = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.ParameterEstimation, Area.RandomExperiment, Area.RelativeFrequency, Scope.ObservedDataEvidence,
        Ability.ProcedureExecution
    ]);
export const stability = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.LawOfLargeNumbers, Area.RelativeFrequency, Area.RepeatedIndependentTrials, Scope.ObservedDataEvidence,
        Ability.InductiveReasoning, Ability.TextualArticulation
    ]);

// 5.10 — Known outcome probabilities
export const simpleProbability = () => new DatasetPermutationBuilder()
    .addLabels([Area.ClassicalProbability, Area.DiscreteUniformDistribution, Ability.ProcedureExecution]);
export const weightedEvent = () => new DatasetPermutationBuilder()
    .addLabels([Area.ProbabilityEvent, Area.DiscreteProbabilityDistribution, Ability.ProcedureExecution]);
export const digitalProbability = () => new DatasetPermutationBuilder()
    .addLabels([Scope.Spreadsheet, Ability.ProcedureExecution])
    .applyLabelVariants([
        [Area.ClassicalProbability, Area.DiscreteUniformDistribution],
        [Area.ProbabilityEvent, Area.DiscreteProbabilityDistribution]
    ]);

// MSA 3.8 and AHR L 1.1.1–2 — Choose a solution method and solve equations or systems
export const solveQuadratic = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.EquationSolving, Area.QuadraticExpressionDependence, Scope.SingleVariable, Ability.ProcedureApplicability
    ])
    .applyLabelVariants([
        [Ability.LogicalInference],
        [Area.Root, Ability.ProcedureExecution],
        [Area.CompletingSquare, Ability.ProcedureExecution],
        [Area.QuadraticFormula, Ability.ProcedureExecution],
        [Area.AlgebraicFactorization, Ability.ProcedureExecution]
    ]);
export const compareQuadraticMethods = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.EquationSolving, Area.QuadraticExpressionDependence, Scope.SingleVariable,
        Ability.ProcedureApplicability, Ability.TextualArticulation
    ]);
export const transformSystem = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.LinearSystemSolutionSet, Area.SystemOfEquations, Area.SystemSolving,
        Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution
    ])
    .applyLabelVariants([[Area.SystemSubstitution], [Area.SystemElimination]]);
export const compareSystemMethods = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.LinearSystemSolutionSet, Area.SystemOfEquations, Area.SystemSolving,
        Ability.ProcedureApplicability, Ability.TextualArticulation
    ]);

// MSA 3.11 and AHR L 4.1.1 — Model quantities and solve for inputs
export const functionFamilies = [
    [Area.AffineExpressionDependence], [Area.QuadraticExpressionDependence], [Area.ExponentialExpressionDependence]
];
export const formModel = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicModeling, Area.DependentVariable, Area.Equation, Area.IndependentVariable, Area.NumericFunction,
        Ability.Formalization, Ability.TextualReception
    ])
    .applyLabelVariants(functionFamilies);
export const solveModel = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicModeling, Area.Equation, Area.EquationSolving, Scope.SingleVariable, Ability.Formalization,
        Ability.ProcedureExecution, Ability.ResultInterpretation, Ability.TextualReception
    ])
    .applyLabelVariants([[Area.QuadraticExpressionDependence], [Area.ExponentialExpressionDependence]]);

// MSA 3.12 and AHR L 4.1.1 — Model periodic motion with a sin(bx) starting at equilibrium
export const modelPeriodic = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicModeling, Area.FunctionPeriodicity, Area.OscillationParameters, Area.Sine,
        Scope.CartesianCoordinateSystem, Scope.DigitalGraphingTool, Scope.GraphicalAlgebraicRepresentation,
        Scope.RadianScale, Ability.Formalization, Ability.ResultInterpretation
    ]);

// MSA 3.13 and AHR L 2.1.3 — Interpret the average rate over an interval
export const interpretInterval = () => new DatasetPermutationBuilder()
    .addLabels([Area.AverageRateOfChange, Area.NumericFunction, Ability.ResultInterpretation, Ability.TextualReception])
    .applyLabelVariants([[Scope.SymbolicAlgebraicRepresentation], [Scope.TabularAlgebraicRepresentation]]);

// MSA 5.2 and AHR L 5.1.5 — Score completed trials using the specified stopping rule
export const compoundSimulation = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.MonteCarloEstimation, Area.RelativeFrequency, Area.SamplingSimulation, Scope.SimulationEvidence,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([
        [Scope.CombinedEventConditions, Scope.FixedLengthJointTrial],
        [Scope.SingleEventCondition, Scope.OutcomeDependentStoppingTrial]
    ]);

// MSA 5.3 and AHR L 5.1.1 — Assess sample eligibility and design a collection protocol
export const chooseSamplingFrame = () => new DatasetPermutationBuilder()
    .addLabels([Area.SamplingBias, Area.SamplingDesign, Area.StatisticalPopulation, Ability.ProcedureApplicability]);
export const designStudy = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.SamplingDesign, Area.StatisticalQuestion, Area.StatisticalVariable,
        Ability.ProcedureComposition, Ability.TextualArticulation
    ]);
