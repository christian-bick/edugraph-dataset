import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {
    defineImplementationPackage, defineOntologyPackage, toImplementationTodos, toOntologyTodo, toTargets
} from '../../lib/dataset-permutation-builder.ts';
import type {
    BeyondScopeEntry, CompetencyTarget, ImplementationTodo, OntologyTodo, TargetEquivalence
} from '../../types/ml-engine.ts';
import {
    everydayMeasureBenchmarks, measurementUnitChoice, primaryObservationRecords, primarySurveyPlanning
} from './_packages.ts';

// Erster Schulabschluss (2022), mathematics content. Comments use the source notation.
// The two measures shared by 2.7 and 4.7 each have a fresh builder for each source.

// Number and operations

// 1.1 — Quantities relative to zero and parts of a unit
const interpretDirectedQuantity = new DatasetPermutationBuilder()
    .addLabels([Area.SignNotation, Scope.NumbersWithNegatives, Scope.RationalNumbers, Ability.Interpretation]);
const recordDirectedQuantity = new DatasetPermutationBuilder()
    .addLabels([
        Area.SignNotation, Scope.NumbersWithNegatives, Scope.RationalNumbers, Ability.Formalization,
        Ability.TextualReception
    ]);
const referenceZero = new DatasetPermutationBuilder()
    .addLabels([
        Area.Zero, Scope.NumbersWithZero, Scope.RationalNumbers, Ability.Interpretation, Ability.TextualArticulation
    ]);
const useCountsAndParts = new DatasetPermutationBuilder()
    .addLabels([
        Area.IntegerNotation, Area.FractionNotation, Scope.IntegerNumbers, Scope.FractionNumbers,
        Scope.NumbersWithoutNegatives, Ability.Formalization, Ability.TextualReception
    ]);

// 1.3 — Meanings of operations
const directedSum = new DatasetPermutationBuilder()
    .addLabels([
        Area.AbsoluteNumberMagnitude, Area.Addition, Scope.Numberline, Scope.NumbersWithNegatives,
        Scope.RationalNumbers, Ability.ProcedureUnderstanding
    ]);
const subtractionMove = new DatasetPermutationBuilder()
    .addLabels([
        Area.Addition, Area.InverseElement, Area.Subtraction, Scope.NumbersWithNegatives, Scope.RationalNumbers,
        Ability.ProcedureUnderstanding
    ]);
const partitionProduct = new DatasetPermutationBuilder()
    .addLabels([
        Area.Division, Area.FractionDenominatorInterpretation, Area.FractionNumeratorInterpretation,
        Area.Multiplication, Scope.EqualShares, Scope.FractionNumbers, Ability.Interpretation
    ]);
const fractionDivisionInputs = [
    [Scope.FractionDividend, Scope.FractionDivisor], [Scope.FractionDividend, Scope.IntegerDivisor],
    [Scope.FractionDivisor, Scope.IntegerDividend]
];
const interpretDivision = new DatasetPermutationBuilder()
    .addLabels([Area.Division, Scope.NumbersWithoutNegatives, Ability.Interpretation])
    .applyLabelVariants(fractionDivisionInputs);
const basicOperations = [[Area.Addition], [Area.Subtraction], [Area.Multiplication], [Area.Division]];
const explainPartialSteps = new DatasetPermutationBuilder()
    .addLabels([
        Area.ArithmeticEvaluation, Scope.RationalNumbers, Scope.MultiStep, Ability.ProcedureUnderstanding,
        Ability.TextualArticulation
    ])
    .applyLabelVariants(basicOperations);

// 1.4 — Factors and divisibility
const factorPairs = new DatasetPermutationBuilder()
    .addLabels([Area.FactorsAndMultiples, Ability.ProcedureExecution])
    .applyUpperRangeVariants({through: 100});
const divisibility = new DatasetPermutationBuilder()
    .addLabels([Area.FactorsAndMultiples, Area.PerfectDivisibility, Ability.ProcedureExecution])
    .applyUpperRangeVariants({through: 100});
const primeOrComposite = new DatasetPermutationBuilder()
    .addLabels([Ability.ConceptClassification])
    .applyLabelVariants([[Area.PrimeNumbers], [Area.CompositeNumbers]])
    .applyUpperRangeVariants({through: 100});
const commonFactor = new DatasetPermutationBuilder()
    .addLabels([
        Area.GreatestCommonDivisor, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Ability.ProcedureExecution
    ]);
const primeProduct = new DatasetPermutationBuilder()
    .addLabels([
        Area.Factorization, Area.PrimeNumbers, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives,
        Ability.ProcedureExecution
    ]);

// 1.5 — Choosing a useful form
const efficientForm = new DatasetPermutationBuilder()
    .addLabels([
        Area.ArithmeticEvaluation, Scope.ConversionRepresentation, Scope.MultiStep, Scope.RationalNumbers,
        Ability.ProcedureExecution, Ability.ProcedureIdentification
    ])
    .applyLabelVariants([[Area.DecimalEquivalence], [Area.PercentageEquivalence]]);
const powerOfTenEstimate = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericApproximation, Scope.IntegerExponent, Scope.ScientificExponentNotation,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([[Scope.PositiveExponent], [Scope.NegativeExponent]]);
const chooseScientificForm = new DatasetPermutationBuilder()
    .addLabels([
        Area.DecimalNotation, Area.Exponentiation, Scope.ScientificExponentNotation, Scope.IntegerExponent,
        Ability.ProcedureApplicability, Ability.Formalization, Ability.TextualReception
    ]);

// 1.6 — Calculating and interpreting signed changes
const signVariants = [[Scope.NumbersWithoutNegatives], [Scope.NumbersWithNegatives]];
const runningScore = new DatasetPermutationBuilder()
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
const signedStories = new DatasetPermutationBuilder()
    .addLabels([
        Area.ArithmeticEvaluation, Scope.NumbersWithNegatives, Scope.RationalNumbers, Ability.ProcedureExecution,
        Ability.TextualReception
    ])
    .applyLabelVariants([
        ...basicOperations,
        ...fractionDivisionInputs.map(inputs => [Area.Division, Area.FractionNotation, ...inputs])
    ]);
const operationStories = new DatasetPermutationBuilder()
    .addLabels([
        Scope.NumbersWithNegatives, Scope.RationalNumbers, Ability.ResultInterpretation, Ability.TextualArticulation
    ])
    .applyLabelVariants([[Area.Addition], [Area.Multiplication], [Area.Division]]);
const changeStory = new DatasetPermutationBuilder()
    .addLabels([
        Area.Subtraction, Scope.RationalNumbers, Scope.NumbersWithNegatives, Ability.ResultInterpretation,
        Ability.TextualArticulation
    ]);

// 1.7 — Why extend a number system?
const needIntegers = new DatasetPermutationBuilder()
    .addLabels([
        Area.OperationClosure, Area.NumberSystemRelations, Area.Subtraction, Scope.IntegerNumbers,
        Scope.NumbersWithNegatives, Scope.DisproofByCounterexample, Ability.DeductiveReasoning,
        Ability.TextualArticulation
    ]);
const needFractions = new DatasetPermutationBuilder()
    .addLabels([
        Area.OperationClosure, Area.NumberSystemRelations, Area.Division, Scope.RationalNumbers,
        Scope.IntegerDividend, Scope.IntegerDivisor, Scope.FractionQuotient, Scope.DisproofByCounterexample,
        Ability.DeductiveReasoning, Ability.TextualArticulation
    ]);

// 1.8 — Fractions and the reference whole
const interpretPart = new DatasetPermutationBuilder()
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
const explainReferenceWhole = new DatasetPermutationBuilder()
    .addLabels([
        Area.FractionNumeratorInterpretation, Area.FractionDenominatorInterpretation, Scope.FractionNumbers,
        Scope.EqualShares, Ability.Interpretation, Ability.TextualArticulation
    ])
    .applyLabelVariants([[Scope.SingleFrameOfReference], [Scope.MultipleFramesOfReference]]);
const partsOfSeveral = new DatasetPermutationBuilder()
    .addLabels([
        Area.FractionNumeratorInterpretation, Area.FractionDenominatorInterpretation, Scope.ImproperFractions,
        Scope.EqualShares, Ability.Interpretation, Ability.TextualArticulation
    ]);
const relativeShare = new DatasetPermutationBuilder()
    .addLabels([
        Area.FractionNumeratorInterpretation, Area.FractionDenominatorInterpretation, Area.ProportionalScaling,
        Scope.ProperFractions, Ability.Interpretation, Ability.TextualArticulation
    ]);

// 1.9 — Laws of arithmetic
const regroupSums = new DatasetPermutationBuilder()
    .addLabels([
        Area.Addition, Scope.NumbersWithNegatives, Scope.RationalNumbers, Ability.ProcedureExecution,
        Ability.ProcedureIdentification
    ])
    .applyLabelVariants([[Area.CommutativeLaw], [Area.AssociativeLaw]])
    .applyLabelVariants([[], [Area.InverseElement, Area.Subtraction]]);
const simplifyProducts = new DatasetPermutationBuilder()
    .addLabels([
        Area.Multiplication, Scope.NumbersWithNegatives, Scope.RationalNumbers, Ability.ProcedureExecution,
        Ability.ProcedureIdentification
    ])
    .applyLabelVariants([
        [Area.CommutativeLaw], [Area.AssociativeLaw], [Area.Addition, Area.DistributiveLaw],
        [Area.Division, Area.InverseElement], [Area.Addition, Area.DistributiveLaw, Area.Division]
    ]);

// 1.10 — Estimates and bounds
const estimateFractionCalculation = new DatasetPermutationBuilder()
    .addLabels([
        Area.FractionReferenceComparison, Area.NumericApproximation, Scope.FractionNumbers,
        Scope.SingleFrameOfReference, Ability.ProcedureExecution
    ])
    .applyLabelVariants([[Area.Addition], [Area.Subtraction]]);
const boundResult = new DatasetPermutationBuilder()
    .addLabels([
        Area.ArithmeticEvaluation, Area.NumericApproximation, Scope.MultiStep, Scope.RationalNumbers,
        Ability.PlausibilityEvaluation
    ]);

// 1.11 — Rounding for a purpose
const roundForPurpose = new DatasetPermutationBuilder()
    .addLabels([
        Scope.Base10, Scope.ArabicNumerals, Ability.ProcedureApplicability, Ability.ProcedureExecution,
        Ability.TextualReception, Ability.TextualArticulation
    ])
    .applyLabelVariants([
        [Area.IntegerRounding, Scope.IntegerNumbers], [Area.DecimalRounding, Scope.DecimalNumbers]
    ]);

// 1.12 — Interpreting and checking a result
const interpretRemainder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Division, Area.ImperfectDivisibility, Area.Modulo, Scope.MultiStep, Ability.ResultInterpretation,
        Ability.TextualReception
    ]);
const withOrWithoutContext = [[], [Ability.TextualReception]];
const checkAndInterpret = new DatasetPermutationBuilder()
    .addLabels([
        Area.ArithmeticEvaluation, Scope.RationalNumbers, Ability.CorrectnessEvaluation, Ability.ResultInterpretation,
        Ability.TextualArticulation
    ])
    .applyLabelVariants(withOrWithoutContext);

// 1.13 — Inverse operations
const reverseDivision = new DatasetPermutationBuilder()
    .addLabels([Area.Division, Area.Multiplication, Scope.NumbersWithoutNegatives, Ability.ProcedureUnderstanding])
    .applyLabelVariants(fractionDivisionInputs);
const reverseAddition = new DatasetPermutationBuilder()
    .addLabels([
        Area.Addition, Area.Subtraction, Scope.RationalNumbers, Ability.ProcedureUnderstanding,
        Ability.TextualArticulation
    ]);
const undoOperation = new DatasetPermutationBuilder()
    .addLabels([Area.Equation, Scope.RationalNumbers, Ability.ProcedureInversion])
    .applyLabelVariants([[Area.Addition, Area.Subtraction], [Area.Multiplication, Area.Division]]);

// 1.14 — Percentages and interest
const findPart = new DatasetPermutationBuilder()
    .addLabels([
        Area.PercentageEquivalence, Area.PercentageRateApplication, Area.ProportionalScaling,
        Scope.NumbersWithoutNegatives, Scope.RationalNumbers, Ability.ProcedureExecution
    ]);
const findWhole = new DatasetPermutationBuilder()
    .addLabels([
        Area.PercentageEquivalence, Area.PercentageRateApplication, Area.ProportionalScaling,
        Scope.NumbersWithoutNegatives, Scope.RationalNumbers, Ability.ProcedureInversion
    ]);
const rateFromChange = new DatasetPermutationBuilder()
    .addLabels([
        Area.PercentageRateDetermination, Area.ProportionalScaling, Area.Subtraction, Scope.MultiStep,
        Scope.NumbersWithoutNegatives, Scope.RationalNumbers, Ability.ProcedureExecution, Ability.TextualReception
    ])
    .applyLabelVariants([[], [Area.AbsoluteNumberMagnitude]]);
const justifyShare = new DatasetPermutationBuilder()
    .addLabels([
        Area.PercentageRateApplication, Area.PercentageEquivalence, Area.ProportionalScaling, Scope.RationalNumbers,
        Scope.NumbersWithoutNegatives, Scope.BarModel, Ability.Interpretation, Ability.TextualArticulation
    ]);

// 1.15 — Powers and roots
const evaluatePowers = new DatasetPermutationBuilder()
    .addLabels([
        Area.ArithmeticExpression, Area.Exponentiation, Scope.IntegerExponent, Scope.ArabicNumerals,
        Scope.TwoOperands, Ability.ProcedureExecution
    ]);
const evaluateRoots = new DatasetPermutationBuilder()
    .addLabels([Area.Root, Area.RootIndex, Scope.IntegerNumbers, Ability.ProcedureExecution]);
const explainPower = new DatasetPermutationBuilder()
    .addLabels([
        Area.Exponentiation, Area.PowerBase, Area.Exponent, Scope.PositiveExponent, Scope.IntegerExponent,
        Ability.Interpretation, Ability.TextualArticulation
    ]);
const explainRoot = new DatasetPermutationBuilder()
    .addLabels([
        Area.Root, Area.RootIndex, Area.Exponentiation, Scope.IntegerNumbers, Ability.Interpretation,
        Ability.TextualArticulation
    ]);

// 1.17 — Written algorithms
const writtenOperations = [
    Area.AdditionStandardAlgorithm, Area.SubtractionStandardAlgorithm,
    Area.MultiplicationStandardAlgorithm, Area.DivisionStandardAlgorithm
];
const writtenCalculation = new DatasetPermutationBuilder()
    .addLabels([Scope.ArabicNumerals, Scope.Base10, Scope.NumbersWithoutNegatives, Ability.ProcedureExecution])
    .applyLabelVariants([
        ...writtenOperations.map(operation => operation === Area.DivisionStandardAlgorithm
            ? [operation, Scope.IntegerNumbers, Scope.MultipleDigitDividend]
            : [operation, Scope.IntegerNumbers, Scope.NumbersSmaller1000000, Scope.TwoOperands]),
        ...writtenOperations.map(operation => [operation, Scope.DecimalNumbers, Scope.MultipleDigitLargestOperand])
    ]);
const selectAndDescribe = new DatasetPermutationBuilder()
    .addLabels([Scope.Base10, Scope.DecimalNumbers, Ability.ProcedureApplicability, Ability.TextualArticulation])
    .applyLabelVariants(writtenOperations.map(operation => [operation]));

// Quantities and measurement

// 2.1 — Iterating a unit
const iterateLengthUnit = new DatasetPermutationBuilder()
    .addLabels([Area.MeasuringLength, Scope.IntegerNumbers, Ability.ProcedureExecution])
    .applyUpperRangeVariants({through: 20});
const countSquares = new DatasetPermutationBuilder()
    .addLabels([
        Area.AreaCalculation, Area.Iteration, Area.Square, Scope.IntegerNumbers, Scope.TileScale,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([[], [Scope.SquareCentimeterScale], [Scope.SquareMeterScale]]);
const countCubes = new DatasetPermutationBuilder()
    .addLabels([
        Area.Cube, Area.MeasuringVolume, Area.Numeration, Scope.CubeScale, Scope.IntegerNumbers,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([[], [Scope.CubicCentimeterScale]]);
const fractionalPacking = new DatasetPermutationBuilder()
    .addLabels([
        Area.MeasuringVolume, Area.Multiplication, Area.RectangularPrism, Area.VolumeCalculation, Scope.CubeScale,
        Scope.FractionNumbers, Ability.ProcedureExecution
    ]);
const contextualIteration = new DatasetPermutationBuilder()
    .addLabels([Area.Iteration, Area.UnitScaleRelation, Ability.ProcedureExecution, Ability.TextualReception])
    .applyLabelVariants([
        [Area.MeasuringLength, Scope.SegmentScale], [Area.AreaCalculation, Area.Square, Scope.TileScale],
        [Area.MeasuringVolume, Area.Cube, Scope.CubeScale]
    ]);

// 2.2 — Converting measures
const conversionProfiles = [
    [Area.UnitMagnitudeScaling, Scope.KilometerScale, Scope.MeterScale],
    [Area.UnitMagnitudeScaling, Scope.CentimeterScale, Scope.MeterScale],
    [Area.UnitMagnitudeScaling, Scope.GramScale, Scope.KilogramScale],
    [
        Area.UnitMagnitudeScaling, Scope.LiquidVolumes, Scope.LiterScale, Scope.MilliliterScale,
        Scope.VolumeMeasurement
    ],
    [Area.UnitFactorScaling, Scope.HourIntervals, Scope.MinuteIntervals],
    [Area.UnitFactorScaling, Scope.MinuteIntervals, Scope.SecondIntervals]
];
const rescaleDirect = new DatasetPermutationBuilder()
    .addLabels([Ability.ProcedureExecution])
    .applyLabelVariants(conversionProfiles)
    .applyLabelVariants([[Scope.IntegerNumbers], [Scope.DecimalNumbers]]);
const poweredUnits = new DatasetPermutationBuilder()
    .addLabels([Area.UnitMagnitudeScaling, Area.UnitDimensionality, Ability.ProcedureExecution])
    .applyLabelVariants([
        [Scope.SquareMeterScale, Scope.SquareCentimeterScale], [Scope.CubicMeterScale, Scope.CubicCentimeterScale]
    ]);
const convertCurrency = new DatasetPermutationBuilder()
    .addLabels([
        Area.UnitMagnitudeScaling, Scope.Euro, Scope.MajorDenomination, Scope.HundredthDenomination,
        Ability.ProcedureExecution
    ]);

// 2.3 — Estimating from a familiar quantity
const estimateWithBenchmark = new DatasetPermutationBuilder()
    .addLabels([Area.Estimation, Ability.ProcedureExecution])
    .applyLabelVariants([
        [Area.MeasuringLength, Scope.CentimeterScale], [Area.MeasuringLength, Scope.MeterScale],
        [Area.MeasuringWeight, Scope.GramScale], [Area.MeasuringWeight, Scope.KilogramScale],
        [Area.MeasuringVolume, Scope.LiquidVolumes, Scope.LiterScale]
    ]);

// 2.4 — Plane measures
const rectangleArea = new DatasetPermutationBuilder()
    .addLabels([
        Area.AreaCalculation, Area.Multiplication, Area.Rectangle, Scope.TwoOperands, Ability.ProcedureExecution
    ])
    .applyLabelVariants(withOrWithoutContext);
const polygonPerimeter = new DatasetPermutationBuilder()
    .addLabels([Area.PerimeterCalculation, Scope.IntegerNumbers, Ability.ProcedureExecution])
    .applyLabelVariants([[Area.Triangle], [Area.Addition, Area.Equation, Area.Rectangle]]);
const triangleArea = new DatasetPermutationBuilder()
    .addLabels([Area.AreaCalculation, Ability.ProcedureExecution])
    .applyLabelVariants([
        [Area.RightTriangle, Area.ShapeSynthesis, Ability.SpatialGeneration],
        [Area.AcuteTriangle, Area.ShapeDecomposition, Ability.VisualDecomposition],
        [Area.ObtuseTriangle, Area.ShapeDecomposition, Ability.VisualDecomposition]
    ])
    .applyLabelVariants(withOrWithoutContext);
const circleMeasures = new DatasetPermutationBuilder()
    .addLabels([Area.Circle, Area.Equation, Area.Pi, Ability.ProcedureExecution])
    .applyLabelVariants([[Area.AreaCalculation], [Area.CircumferenceCalculation]]);
const rectilinearArea = new DatasetPermutationBuilder()
    .addLabels([
        Area.Addition, Area.AreaCalculation, Area.Rectangle, Area.ShapeDecomposition, Ability.ProcedureExecution,
        Ability.VisualDecomposition
    ]);
const compositeArea = new DatasetPermutationBuilder()
    .addLabels([
        Area.AreaCalculation, Area.Addition, Area.ShapeDecomposition, Area.Rectangle, Ability.ProcedureExecution,
        Ability.VisualDecomposition
    ])
    .applyLabelVariants([[Area.Triangle], [Area.HalfCircle, Area.Pi], [Area.Triangle, Area.HalfCircle, Area.Pi]]);
const compositeBoundary = new DatasetPermutationBuilder()
    .addLabels([
        Area.PerimeterCalculation, Area.Addition, Area.ShapeDecomposition, Area.Rectangle, Ability.ProcedureExecution,
        Ability.VisualDecomposition
    ])
    .applyLabelVariants([
        [], [Area.Triangle], [Area.HalfCircle, Area.Pi], [Area.Triangle, Area.HalfCircle, Area.Pi]
    ]);
const measurePlaneDigitally = new DatasetPermutationBuilder()
    .addLabels([Scope.DigitalGeometryTool, Ability.ProcedureComposition, Ability.ProcedureExecution])
    .applyLabelVariants([
        [Area.AreaCalculation, Area.Rectangle], [Area.AreaCalculation, Area.Triangle],
        [Area.AreaCalculation, Area.Circle], [Area.PerimeterCalculation, Area.Rectangle],
        [Area.PerimeterCalculation, Area.Triangle], [Area.CircumferenceCalculation, Area.Circle]
    ]);

// 2.5 — Volume and exposed surface
const prismVolume = new DatasetPermutationBuilder()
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
const prismPyramidSurface = new DatasetPermutationBuilder()
    .addLabels([Area.SurfaceAreaCalculation, Scope.GeometricNet, Ability.ProcedureExecution])
    .applyLabelVariants(netSolids)
    .applyLabelVariants(withOrWithoutContext);
const solidVolume = new DatasetPermutationBuilder()
    .addLabels([Area.Equation, Area.VolumeCalculation, Ability.ProcedureExecution])
    .applyLabelVariants([[Area.Pyramid], [Area.Cylinder, Area.Pi]])
    .applyLabelVariants(withOrWithoutContext);
const cylinderSurface = new DatasetPermutationBuilder()
    .addLabels([
        Area.RightCircularCylinder, Area.SurfaceAreaCalculation, Area.CircumferenceCalculation, Area.Pi,
        Ability.ProcedureExecution
    ]);
const joinedVolume = new DatasetPermutationBuilder()
    .addLabels([
        Area.Addition, Area.ShapeDecomposition, Area.VolumeCalculation, Ability.ProcedureExecution,
        Ability.VisualDecomposition
    ])
    .applyLabelVariants([[Area.Cube], [Area.Prism]])
    .applyLabelVariants(withOrWithoutContext);
const exposedFaces = new DatasetPermutationBuilder()
    .addLabels([
        Area.Addition, Area.ShapeDecomposition, Area.SurfaceAreaCalculation, Ability.ProcedureExecution,
        Ability.VisualDecomposition
    ])
    .applyLabelVariants([
        [Area.AreaCalculation, Area.Prism, Area.Triangle], [Area.AreaCalculation, Area.Prism, Area.Trapezoid],
        [Area.Cube], [Area.Prism]
    ])
    .applyLabelVariants(withOrWithoutContext);
const addedSolids = [[Area.Pyramid], [Area.RightCircularCylinder, Area.Pi]];
const mixedVolume = new DatasetPermutationBuilder()
    .addLabels([
        Area.VolumeCalculation, Area.ShapeDecomposition, Area.Addition, Area.RectangularPrism,
        Ability.ProcedureExecution, Ability.VisualDecomposition
    ])
    .applyLabelVariants(addedSolids);
const mixedSurface = new DatasetPermutationBuilder()
    .addLabels([
        Area.SurfaceAreaCalculation, Area.ShapeDecomposition, Area.Addition, Area.RectangularPrism,
        Ability.ProcedureExecution, Ability.VisualDecomposition
    ])
    .applyLabelVariants(addedSolids);
const measureSolidDigitally = new DatasetPermutationBuilder()
    .addLabels([Scope.DigitalGeometryTool, Ability.ProcedureComposition, Ability.ProcedureExecution])
    .applyLabelVariants([[Area.VolumeCalculation], [Area.SurfaceAreaCalculation]])
    .applyLabelVariants([[Area.Prism], [Area.Pyramid], [Area.Cylinder]]);

// 2.6 — Reading and evaluating measurements
const readInstrumentLengths = new DatasetPermutationBuilder()
    .addLabels([
        Area.MeasuringLength, Area.StatisticalVariable, Scope.CentimeterScale, Scope.IntegerNumbers,
        Scope.ObservedMeasurement, Ability.ProcedureExecution
    ]);
const measureAngle = new DatasetPermutationBuilder()
    .addLabels([Area.AngleCalculation, Scope.DegreeScale, Scope.Protractor, Ability.ProcedureExecution]);
const digitalReadings = new DatasetPermutationBuilder()
    .addLabels([
        Area.MeasuringLength, Scope.ObservedMeasurement, Scope.LaserRuler, Scope.MeterScale,
        Ability.ProcedureExecution
    ]);
const measuredQuantities = [[Area.MeasuringLength, Scope.MeterScale], [Area.MeasuringWeight, Scope.KilogramScale]];
const sourceExtraction = new DatasetPermutationBuilder()
    .addLabels([Scope.ProvidedMeasurement, Ability.InformationExtraction, Ability.RelevanceEvaluation])
    .applyLabelVariants(measuredQuantities);
const computeWithData = new DatasetPermutationBuilder()
    .addLabels([
        Area.UnitDimensionality, Scope.MultiStep, Ability.ProcedureComposition, Ability.ProcedureExecution
    ]);
const evaluateMethod = new DatasetPermutationBuilder()
    .addLabels([Ability.ProcedureApplicability, Ability.TextualArticulation])
    .applyLabelVariants(measuredQuantities);
const reportPrecision = new DatasetPermutationBuilder()
    .addLabels([Area.DecimalPrecision, Area.NumericApproximation, Ability.CorrectnessEvaluation])
    .applyLabelVariants([[Scope.ObservedMeasurement], [Scope.ProvidedMeasurement]]);
const evaluateOutcome = new DatasetPermutationBuilder()
    .addLabels([Scope.ProvidedMeasurement, Ability.ResultInterpretation, Ability.PlausibilityEvaluation])
    .applyLabelVariants(measuredQuantities);

// 2.7 — Deriving lengths and angles
const rightTriangleMeasure = () => new DatasetPermutationBuilder()
    .addLabels([Area.LengthCalculation, Area.PythagoreanTheorem, Area.RightTriangle, Scope.TwoDimensional])
    .applyLabelVariants([[Ability.ProcedureExecution], [Ability.ProcedureInversion]])
    .applyLabelVariants(withOrWithoutContext);
const similarTriangleMeasure = () => new DatasetPermutationBuilder()
    .addLabels([Ability.ProcedureExecution, Ability.ProcedureIdentification])
    .applyLabelVariants([[Area.AATriangleSimilarity], [Area.SASTriangleSimilarity], [Area.SSSTriangleSimilarity]]);
const angleRelations = new DatasetPermutationBuilder()
    .addLabels([
        Area.AngleCalculation, Area.Equation, Area.EquationSolving, Area.UnknownVariable, Scope.DegreeScale,
        Scope.MultiStep, Ability.Formalization, Ability.ProcedureExecution
    ])
    .applyLabelVariants([
        [Area.SupplementaryAngles], [Area.ComplementaryAngles], [Area.VerticalAngles], [Area.AdjacentAngles]
    ]);
const measureFigureDigitally = new DatasetPermutationBuilder()
    .addLabels([Scope.DigitalGeometryTool, Ability.ProcedureComposition, Ability.ProcedureExecution])
    .applyLabelVariants([
        [Area.LengthCalculation, Area.PythagoreanTheorem], [Area.LengthCalculation, Area.SimilarityRelation],
        [Area.AngleCalculation, Area.SimilarityRelation]
    ]);

// Patterns and functions

// 3.1 — Roles of a variable
const variableRoles = [[Area.UnknownVariable], [Area.GeneralizedVariable], [Area.VaryingVariable]];
const useRoles = new DatasetPermutationBuilder()
    .addLabels([Ability.Formalization, Ability.TextualReception])
    .applyLabelVariants(variableRoles);
const giveExamples = new DatasetPermutationBuilder()
    .addLabels([Ability.ConceptSpecification, Ability.TextualArticulation])
    .applyLabelVariants(variableRoles);

// 3.2 — Expressions in context
const formExpression = new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicExpression, Area.AlgebraicModeling, Scope.ArabicNumerals, Ability.Formalization,
        Ability.TextualReception
    ]);
const rewriteExpression = new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicEquivalence, Area.AlgebraicExpression, Scope.SymbolicAlgebraicRepresentation,
        Scope.VerbalAlgebraicRepresentation, Ability.ProcedureExecution, Ability.TextualReception
    ]);
const interpretForms = new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicEquivalence, Area.AlgebraicExpression, Scope.SymbolicAlgebraicRepresentation,
        Scope.VerbalAlgebraicRepresentation, Ability.Interpretation, Ability.TextualReception
    ]);

// 3.3 — Linked percentage changes
const linkedPercent = new DatasetPermutationBuilder()
    .addLabels([
        Area.PercentageRateApplication, Area.ProportionalScaling, Scope.MultiStep, Scope.NumbersWithoutNegatives,
        Scope.RationalNumbers, Ability.ProcedureExecution, Ability.TextualReception
    ]);
const percentTool = new DatasetPermutationBuilder()
    .addLabels([
        Area.PercentageRateApplication, Area.ProportionalScaling, Scope.MultiStep, Scope.NumbersWithoutNegatives,
        Scope.RationalNumbers, Scope.Spreadsheet, Ability.Formalization, Ability.ProcedureExecution,
        Ability.TextualReception
    ]);

// 3.4 — Scale drawings
const readScale = new DatasetPermutationBuilder()
    .addLabels([Area.ProportionalScaling, Area.SimilarityRelation, Ability.ProcedureExecution])
    .applyLabelVariants([[Area.LengthCalculation], [Area.AreaCalculation]]);
const rescale = new DatasetPermutationBuilder()
    .addLabels([
        Area.ProportionalScaling, Area.ShapeResizingConservation, Area.SimilarityRelation, Ability.VisualArticulation
    ]);
const drawFromMeasures = new DatasetPermutationBuilder()
    .addLabels([
        Area.ProportionalScaling, Area.ShapeResizingConservation, Area.SimilarityRelation, Ability.TextualReception,
        Ability.VisualArticulation
    ]);

// 3.5 — Translating between representations
const modelLinear = new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.AlgebraicModeling, Area.DependentVariable, Area.Equation,
        Area.IndependentVariable, Area.NumericFunction, Ability.Formalization, Ability.TextualReception
    ]);
const tabulateAndPlot = new DatasetPermutationBuilder()
    .addLabels([
        Area.Equation, Area.NumericFunction, Area.OrderedCoordinatePair, Area.PointPlotting,
        Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Scope.TabularAlgebraicRepresentation,
        Ability.Formalization, Ability.VisualArticulation
    ]);
const tableOrGraph = [
    [Scope.TabularAlgebraicRepresentation],
    [Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation]
];
const recoverRule = new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.AverageRateOfChange, Area.ConstantTerm, Area.Equation,
        Area.NumericFunction, Scope.SymbolicAlgebraicRepresentation, Ability.Formalization
    ])
    .applyLabelVariants(tableOrGraph);
const putIntoWords = new DatasetPermutationBuilder()
    .addLabels([
        Area.DependentVariable, Area.IndependentVariable, Area.NumericFunction, Scope.VerbalAlgebraicRepresentation,
        Ability.Interpretation, Ability.TextualArticulation, Ability.VisualReception
    ])
    .applyLabelVariants(tableOrGraph);
const buildRecords = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Area.OrderedCoordinatePair, Scope.CartesianCoordinateSystem,
        Scope.GraphicalAlgebraicRepresentation, Scope.TabularAlgebraicRepresentation,
        Scope.VerbalAlgebraicRepresentation, Ability.TextualReception, Ability.VisualArticulation
    ])
    .applyLabelVariants([[], [Scope.DigitalGraphingTool]]);
const transferRecords = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Area.OrderedCoordinatePair, Scope.CartesianCoordinateSystem,
        Scope.GraphicalAlgebraicRepresentation, Scope.TabularAlgebraicRepresentation, Ability.VisualArticulation,
        Ability.VisualReception
    ])
    .applyLabelVariants([[], [Scope.DigitalGraphingTool]]);

// 3.6 — Constant ratios and constant products
const classifyDependence = new DatasetPermutationBuilder()
    .addLabels([
        Area.DirectProportionalDependence, Area.InverseProportionalDependence, Scope.TabularAlgebraicRepresentation,
        Ability.ConceptClassification, Ability.TextualArticulation, Ability.TextualReception
    ]);
const findDirectValue = new DatasetPermutationBuilder()
    .addLabels([
        Area.Division, Area.ProportionalScaling, Area.RatioEquivalence, Scope.NumbersWithoutNegatives,
        Scope.RationalNumbers, Ability.ProcedureExecution, Ability.TextualReception
    ]);
const findInverseValue = new DatasetPermutationBuilder()
    .addLabels([Area.InverseProportionalDependence, Ability.ProcedureExecution, Ability.TextualReception]);

// 3.7 — Forming and solving a model
const solveLinearStory = new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicModeling, Area.Equation, Area.EquationSolving, Scope.ArabicNumerals, Scope.ExpressionOnOneSide,
        Scope.MultiStep, Scope.RationalNumbers, Scope.SingleVariable, Ability.Formalization,
        Ability.ProcedureExecution, Ability.TextualReception
    ]);
const scaleMixture = new DatasetPermutationBuilder()
    .addLabels([
        Area.ProportionalScaling, Area.RatioEquivalence, Scope.MultiStep, Scope.NumbersWithoutNegatives,
        Scope.RationalNumbers, Ability.ProcedureExecution, Ability.TextualReception
    ]);
const modelInverse = new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicModeling, Area.Equation, Area.InverseProportionalDependence, Ability.Formalization,
        Ability.ProcedureExecution, Ability.TextualReception
    ]);
const useDigitalModel = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Scope.Spreadsheet, Scope.TabularAlgebraicRepresentation, Ability.Formalization,
        Ability.ProcedureExecution, Ability.TextualReception
    ])
    .applyLabelVariants([
        [Area.AffineExpressionDependence], [Area.DirectProportionalDependence], [Area.InverseProportionalDependence]
    ]);

// 3.8 — Methods for solving a linear equation
const transformEquation = new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.EquationSolving, Scope.RationalNumbers, Scope.SingleVariable,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([[Scope.ExpressionOnOneSide], [Scope.ExpressionOnBothSides]]);
const solveByTrials = new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.EquationSolving, Area.NumericSubstitution, Area.RelationSatisfaction,
        Scope.SingleVariable, Scope.TabularAlgebraicRepresentation, Ability.ProcedureExecution
    ])
    .applyLabelVariants([[], [Scope.Spreadsheet]]);
const solveGraphically = new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.EquationSolving, Area.IntersectionRelation, Area.NumericFunction,
        Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Scope.SingleVariable,
        Ability.ProcedureExecution, Ability.VisualArticulation
    ])
    .applyLabelVariants([[], [Scope.DigitalGraphingTool]]);
const solveWithAlgebraTool = new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.ConstraintTransformationLogic, Area.EquationSolving,
        Scope.DigitalAlgebraTool, Scope.SingleVariable, Scope.SymbolicAlgebraicRepresentation,
        Ability.ProcedureExecution
    ]);
const compareMethods = new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.EquationSolving, Scope.SingleVariable, Ability.ProcedureApplicability,
        Ability.TextualArticulation
    ]);

// 3.10 — Recognizing a linear function across representations
const determineFeatures = new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.AverageRateOfChange, Area.ConstantTerm, Area.NumericFunction,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants(tableOrGraph);
const connectEquationLine = new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.Equation, Area.NumericFunction, Scope.GraphicalAlgebraicRepresentation,
        Scope.SymbolicAlgebraicRepresentation, Ability.Interpretation
    ]);
const linkValues = new DatasetPermutationBuilder()
    .addLabels([
        Area.DependentVariable, Area.Equation, Area.IndependentVariable, Area.NumericFunction,
        Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Scope.TabularAlgebraicRepresentation,
        Ability.Interpretation, Ability.VisualReception
    ]);
const identifyParameters = new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.AverageRateOfChange, Area.ConstantTerm, Area.NumericFunction,
        Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation,
        Scope.SymbolicAlgebraicRepresentation, Scope.TabularAlgebraicRepresentation, Ability.Interpretation,
        Ability.VisualReception
    ]);

// 3.11 — Applying a supplied linear model
const predictQuantity = new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.NumericFunction, Area.NumericSubstitution,
        Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution, Ability.ResultInterpretation,
        Ability.TextualReception
    ]);
const recoverFunctionInput = new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.EquationSolving, Area.NumericFunction,
        Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureInversion, Ability.ResultInterpretation,
        Ability.TextualReception
    ]);

// 3.13 — Meaning of a rate and intercept
const interpretSlope = new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.AverageRateOfChange, Area.ConstantTerm, Area.NumericFunction,
        Ability.Interpretation
    ])
    .applyLabelVariants([...tableOrGraph, [Area.FunctionValueAtZero, Scope.SymbolicAlgebraicRepresentation]]);

// 3.14 — Inventing a context from the rule
const inventSituation = new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.AverageRateOfChange, Area.ConstantTerm, Area.NumericFunction,
        Scope.SymbolicAlgebraicRepresentation, Scope.VerbalAlgebraicRepresentation, Ability.ConceptSpecification,
        Ability.TextualArticulation
    ]);

// Space and shape

// 4.1 — Geometry in the environment
const idealize = new DatasetPermutationBuilder()
    .addLabels([Area.GeometricIdealization, Ability.ConceptSpecification, Ability.RelevanceEvaluation])
    .applyLabelVariants([
        [Area.RightCircularCylinder, Area.VolumeCalculation], [Area.AreaCalculation, Area.Rectangle]
    ]);
const nameFeatures = new DatasetPermutationBuilder()
    .addLabels([Area.GeometricIdealization, Area.ShapeNaming, Ability.VisualRecognition])
    .applyLabelVariants([
        [Area.Point], [Area.Line], [Area.LineSegment], [Area.Angle], [Area.Plane], [Area.Prism], [Area.Cylinder]
    ]);
const linePositions = [[Area.ParallelismRelation], [Area.PerpendicularityRelation], [Area.IntersectionRelation]];
const describeRelations = new DatasetPermutationBuilder()
    .addLabels([Area.GeometricIdealization, Ability.SpatialInterpretation, Ability.TextualArticulation])
    .applyLabelVariants(linePositions);

// 4.2 — Predicting motion
const rigidMotions = [[Area.Rotation], [Area.Reflection], [Area.Translation]];
const predictPlane = new DatasetPermutationBuilder()
    .addLabels([Scope.TwoDimensional, Ability.SpatialImagination, Ability.TextualArticulation])
    .applyLabelVariants(rigidMotions);
const predictSpace = new DatasetPermutationBuilder()
    .addLabels([Scope.ThreeDimensional, Ability.SpatialImagination, Ability.TextualArticulation])
    .applyLabelVariants(rigidMotions);

// 4.3 — Coordinate images
const plotPolygons = new DatasetPermutationBuilder()
    .addLabels([
        Area.Polygon, Area.ShapePlotting, Scope.CartesianCoordinateSystem, Scope.RationalNumbers,
        Ability.VisualArticulation
    ])
    .applyLabelVariants(signVariants)
    .applyLabelVariants(withOrWithoutContext);
const plotRigid = new DatasetPermutationBuilder()
    .addLabels([Scope.TwoDimensional, Ability.SpatialGeneration, Ability.VisualArticulation])
    .applyLabelVariants(rigidMotions);
const plotDilation = new DatasetPermutationBuilder()
    .addLabels([
        Area.ShapePlotting, Area.Dilation, Scope.CartesianCoordinateSystem, Ability.SpatialGeneration,
        Ability.VisualArticulation
    ]);
const plotDigitally = new DatasetPermutationBuilder()
    .addLabels([
        Area.ShapePlotting, Scope.CartesianCoordinateSystem, Scope.DigitalGeometryTool, Ability.VisualArticulation,
        Ability.ProcedureComposition
    ])
    .applyLabelVariants([...rigidMotions, [Area.Dilation]]);

// 4.4 — Nets and models
const drawNet = new DatasetPermutationBuilder()
    .addLabels([Area.ShapeDecomposition, Scope.GeometricNet, Ability.VisualArticulation])
    .applyLabelVariants(netSolids)
    .applyLabelVariants(withOrWithoutContext);
const identifyNet = new DatasetPermutationBuilder()
    .addLabels([
        Area.ShapeDecomposition, Scope.GeometricNet, Ability.SpatialInterpretation, Ability.ConceptClassification
    ])
    .applyLabelVariants(netSolids);
const constructModel = new DatasetPermutationBuilder()
    .addLabels([Area.ShapeSynthesis, Scope.ThreeDimensional, Ability.SpatialGeneration])
    .applyLabelVariants([[Area.Prism], [Area.Pyramid]])
    .applyLabelVariants([[Scope.GeometrySticks], [Scope.DigitalGeometryTool]]);
const prismOrPyramid = [[Area.Prism], [Area.Pyramid]];
const identifyModel = new DatasetPermutationBuilder()
    .addLabels([Area.ShapeNaming, Scope.ThreeDimensional, Ability.VisualRecognition])
    .applyLabelVariants(prismOrPyramid);

// 4.5 — Classifying shapes
const quadrilaterals = new DatasetPermutationBuilder()
    .addLabels([
        Area.ShapeSubsumption, Scope.ShapeAttributes, Ability.ConceptClassification, Ability.VisualRecognition
    ])
    .applyLabelVariants([[Area.Rhombus], [Area.Rectangle], [Area.Square]]);
const classifyAngles = new DatasetPermutationBuilder()
    .addLabels([Area.ShapeClassification, Area.Angle, Scope.DegreeScale, Ability.ConceptClassification]);
const classifyTriangles = new DatasetPermutationBuilder()
    .addLabels([
        Area.Triangle, Area.ShapeClassification, Scope.ShapeAttributes, Ability.ConceptClassification,
        Ability.TextualArticulation
    ]);
const classifySolids = new DatasetPermutationBuilder()
    .addLabels([
        Area.ShapeClassification, Scope.ShapeAttributes, Scope.ThreeDimensional, Ability.ConceptClassification
    ])
    .applyLabelVariants([[Area.Prism], [Area.Pyramid], [Area.Cylinder], [Area.Cone], [Area.Sphere]]);

// 4.6 — Symmetry, congruence and position
const symmetry = new DatasetPermutationBuilder()
    .addLabels([
        Area.Reflection, Area.Rotation, Area.SymmetryRelation, Ability.SpatialInterpretation,
        Ability.TextualArticulation
    ])
    .applyLabelVariants([[Area.Rectangle], [Area.Parallelogram], [Area.Trapezoid], [Area.RegularPolygon]]);
const congruent = new DatasetPermutationBuilder()
    .addLabels([
        Area.CongruenceRelation, Area.GeometricTransformations, Scope.TwoDimensional, Ability.ConceptClassification,
        Ability.SpatialInterpretation
    ]);
const describeCongruence = new DatasetPermutationBuilder()
    .addLabels([
        Area.CongruenceRelation, Scope.TwoDimensional, Ability.SpatialGeneration, Ability.TextualArticulation
    ])
    .applyLabelVariants([...rigidMotions, [Area.Reflection, Area.Rotation, Area.Translation]]);
const lineRelations = new DatasetPermutationBuilder()
    .addLabels([Area.ShapeClassification, Scope.ShapeAttributes, Ability.ConceptClassification])
    .applyLabelVariants([[Area.ParallelismRelation], [Area.PerpendicularityRelation]]);
const describePosition = new DatasetPermutationBuilder()
    .addLabels([Area.Line, Ability.SpatialInterpretation, Ability.TextualArticulation])
    .applyLabelVariants(linePositions);

// 4.7 — Use the measures from 2.7 in both strands. A construction also needs a verifiable trace.
const constructionTools = [[Scope.Straightedge, Scope.Compass], [Scope.DigitalGeometryTool]];
const constructPythagoras = new DatasetPermutationBuilder()
    .addLabels([
        Area.PythagoreanTheorem, Area.RightTriangle, Ability.SpatialGeneration, Ability.VisualArticulation,
        Ability.ProcedureUnderstanding
    ])
    .applyLabelVariants(constructionTools);
const constructSimilarity = new DatasetPermutationBuilder()
    .addLabels([
        Area.SimilarityRelation, Area.Triangle, Ability.SpatialGeneration, Ability.VisualArticulation,
        Ability.ProcedureUnderstanding
    ])
    .applyLabelVariants(constructionTools);

// 4.8 — Drawing to measurements and constructing from constraints
const measuredDrawing = new DatasetPermutationBuilder()
    .addLabels([Ability.VisualArticulation])
    .applyLabelVariants([
        [Area.LinearShapeDrawing, Area.Triangle, Scope.DigitalGeometryTool, Scope.ProvidedMeasurement],
        [Area.LinearShapeDrawing, Area.Triangle, Scope.PhysicalRuler, Scope.Protractor, Scope.ProvidedMeasurement],
        [Area.LinearShapeDrawing, Area.ParallelismRelation, Area.Polygon, Scope.DigitalGeometryTool],
        [Area.LinearShapeDrawing, Area.ParallelismRelation, Area.Polygon, Scope.PhysicalRuler, Scope.Protractor],
        [Area.Circle, Area.CircularShapeDrawing, Scope.DigitalGeometryTool, Scope.ProvidedMeasurement],
        [Area.Circle, Area.CircularShapeDrawing, Scope.Compass, Scope.PhysicalRuler, Scope.ProvidedMeasurement]
    ]);
const classicalConstruction = new DatasetPermutationBuilder()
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
const readStudyTable = new DatasetPermutationBuilder()
    .addLabels([Scope.TwoWayTable, Ability.Interpretation])
    .applyLabelVariants(frequencyMeasures);
const identifyDepartures = new DatasetPermutationBuilder()
    .addLabels([Area.EmpiricalDistributionShape, Area.StatisticalOutlier, Ability.Interpretation]);
const analyzeOutput = new DatasetPermutationBuilder()
    .addLabels([
        Area.StatisticalVariable, Area.FrequencyDistribution, Ability.InformationExtraction,
        Ability.ResultInterpretation
    ])
    .applyLabelVariants([[Scope.DataTable, Scope.Spreadsheet], [Scope.BarGraph, Scope.StatisticalTool]]);

// 5.2 — Simulation with a supplied stream of random digits
const runSimulation = new DatasetPermutationBuilder()
    .addLabels([
        Area.MonteCarloEstimation, Area.RandomExperiment, Area.RelativeFrequency, Area.SamplingSimulation,
        Scope.SimulationEvidence, Ability.ProcedureExecution
    ]);
const compareRuns = new DatasetPermutationBuilder()
    .addLabels([
        Area.SamplingSimulation, Area.MonteCarloEstimation, Area.RelativeFrequency, Scope.SimulationEvidence,
        Ability.HypothesisValidation, Ability.TextualArticulation
    ]);

// 5.3 — Planning a survey
const planSurvey = new DatasetPermutationBuilder()
    .addLabels([
        Area.SampleSurvey, Area.StatisticalQuestion, Area.StatisticalVariable, Ability.ProcedureComposition,
        Ability.TextualArticulation
    ]);

// 5.4 — Recording individual observations before grouping them
const recordObservations = new DatasetPermutationBuilder()
    .addLabels([Area.StatisticalVariable, Scope.DataTable, Ability.Formalization, Ability.InformationExtraction]);
const organizePairedData = new DatasetPermutationBuilder()
    .addLabels([Scope.TwoWayTable, Ability.VisualArticulation])
    .applyLabelVariants(frequencyMeasures);
const barScales = [
    [Scope.StepsOf1], [Scope.EvenNumbers, Scope.StepsOf2], [Scope.MultiplesOf5, Scope.StepsOf5],
    [Scope.MultiplesOf10, Scope.StepsOf10]
];
const sortAndGraph = new DatasetPermutationBuilder()
    .addLabels([
        Area.FrequencyDistribution, Scope.BarGraph, Scope.IntegerNumbers, Ability.VisualArticulation,
        Ability.ConceptClassification
    ])
    .applyLabelVariants(barScales);
const digitalRecords = new DatasetPermutationBuilder()
    .addLabels([
        Area.StatisticalVariable, Area.FrequencyDistribution, Scope.Spreadsheet, Scope.DataTable, Scope.BarGraph,
        Ability.Formalization, Ability.VisualArticulation
    ]);

// 5.5 — Center and spread
const interpretCenter = new DatasetPermutationBuilder()
    .addLabels([Ability.Interpretation, Ability.ProcedureExecution])
    .applyLabelVariants([[Area.ArithmeticMean], [Area.Median]]);
const extremesRange = new DatasetPermutationBuilder()
    .addLabels([Area.DataRange, Area.NumericOrder, Ability.ProcedureExecution, Ability.Interpretation]);

// 5.6 — Making and interpreting displays
const drawBars = new DatasetPermutationBuilder()
    .addLabels([Area.FrequencyDistribution, Scope.BarGraph, Scope.IntegerNumbers, Ability.VisualArticulation])
    .applyLabelVariants(barScales);
const readBars = new DatasetPermutationBuilder()
    .addLabels([Area.FrequencyDistribution, Scope.BarGraph, Scope.IntegerNumbers, Ability.Interpretation])
    .applyLabelVariants(barScales);
const drawSectors = new DatasetPermutationBuilder()
    .addLabels([Area.RelativeFrequency, Scope.PieChart, Ability.VisualArticulation]);
const drawSeries = new DatasetPermutationBuilder()
    .addLabels([Area.StatisticalVariable, Scope.TimeSeriesPlot, Ability.VisualArticulation]);
const readSectors = new DatasetPermutationBuilder()
    .addLabels([Area.RelativeFrequency, Scope.PieChart, Ability.Interpretation]);
const readSeries = new DatasetPermutationBuilder()
    .addLabels([Area.StatisticalVariable, Scope.TimeSeriesPlot, Ability.Interpretation]);
const digitalChart = new DatasetPermutationBuilder()
    .addLabels([Scope.Spreadsheet, Ability.VisualArticulation, Ability.Interpretation])
    .applyLabelVariants([
        [Area.FrequencyDistribution, Scope.BarGraph], [Area.RelativeFrequency, Scope.PieChart],
        [Area.StatisticalVariable, Scope.TimeSeriesPlot]
    ]);

// 5.7 — Judging how a chart frames a claim
const critiqueFraming = new DatasetPermutationBuilder()
    .addLabels([
        Area.FrequencyDistribution, Area.DisplayReferenceValue, Scope.BarGraph, Ability.BiasDetection,
        Ability.IntentIdentification, Ability.TextualArticulation
    ]);

// 5.8 — Chance in everyday accounts
const specifyRandomEvent = new DatasetPermutationBuilder()
    .addLabels([Area.RandomExperiment, Area.ProbabilityEvent, Area.SampleSpace, Ability.TextualArticulation]);
const mediaDescription = new DatasetPermutationBuilder()
    .addLabels([
        Area.ProbabilityEvent, Scope.ProbabilityRepresentation, Ability.TextualReception, Ability.TextualArticulation
    ]);

// 5.9 — Estimates from observed trials
const observedRate = new DatasetPermutationBuilder()
    .addLabels([
        Area.ParameterEstimation, Area.RandomExperiment, Area.RelativeFrequency, Scope.ObservedDataEvidence,
        Ability.ProcedureExecution
    ]);
const stability = new DatasetPermutationBuilder()
    .addLabels([
        Area.LawOfLargeNumbers, Area.RelativeFrequency, Area.RepeatedIndependentTrials, Scope.ObservedDataEvidence,
        Ability.InductiveReasoning, Ability.TextualArticulation
    ]);

// 5.10 — Known outcome probabilities
const simpleProbability = new DatasetPermutationBuilder()
    .addLabels([Area.ClassicalProbability, Area.DiscreteUniformDistribution, Ability.ProcedureExecution]);
const weightedEvent = new DatasetPermutationBuilder()
    .addLabels([Area.ProbabilityEvent, Area.DiscreteProbabilityDistribution, Ability.ProcedureExecution]);
const digitalProbability = new DatasetPermutationBuilder()
    .addLabels([Scope.Spreadsheet, Ability.ProcedureExecution])
    .applyLabelVariants([
        [Area.ClassicalProbability, Area.DiscreteUniformDistribution],
        [Area.ProbabilityEvent, Area.DiscreteProbabilityDistribution]
    ]);

export const spec: CompetencyTarget[] = [
    ...toTargets('KMK.ESA22.ie.s7d-interpret-directed-quantity', interpretDirectedQuantity),
    ...toTargets('KMK.ESA22.ie.s7d-record-directed-quantity', recordDirectedQuantity),
    ...toTargets('KMK.ESA22.ie.s7d-reference-zero', referenceZero),
    ...toTargets('KMK.ESA22.ie.t4y-directed-sum', directedSum),
    ...toTargets('KMK.ESA22.ie.t4y-subtraction-move', subtractionMove),
    ...toTargets('KMK.ESA22.ie.t4y-partition-product', partitionProduct),
    ...toTargets('KMK.ESA22.ie.t4y-interpret-division', interpretDivision),
    ...toTargets('KMK.ESA22.ie.t4x-factor-pairs', factorPairs),
    ...toTargets('KMK.ESA22.ie.t4x-divisibility', divisibility),
    ...toTargets('KMK.ESA22.ie.t4x-prime-or-composite', primeOrComposite),
    ...toTargets('KMK.ESA22.ie.t4x-common-factor', commonFactor),
    ...toTargets('KMK.ESA22.ie.c3t-efficient-form', efficientForm),
    ...toTargets('KMK.ESA22.ie.c3t-power-of-ten-estimate', powerOfTenEstimate),
    ...toTargets('KMK.ESA22.ie.f5h-running-score', runningScore),
    ...toTargets('KMK.ESA22.ie.f5h-signed-stories', signedStories),
    ...toTargets('KMK.ESA22.ie.f5h-operation-stories', operationStories),
    ...toTargets('KMK.ESA22.ie.e2b-interpret-part', interpretPart),
    ...toTargets('KMK.ESA22.ie.q7t-regroup-sums', regroupSums),
    ...toTargets('KMK.ESA22.ie.q7t-simplify-products', simplifyProducts),
    ...toTargets('KMK.ESA22.ie.t7h-benchmark-estimate', estimateFractionCalculation),
    ...toTargets('KMK.ESA22.ie.t7h-bound-result', boundResult),
    ...toTargets('KMK.ESA22.ie.c6p-interpret-remainder', interpretRemainder),
    ...toTargets('KMK.ESA22.ie.e5c-reverse-division', reverseDivision),
    ...toTargets('KMK.ESA22.ie.z2e-find-part', findPart),
    ...toTargets('KMK.ESA22.ie.z2e-find-whole', findWhole),
    ...toTargets('KMK.ESA22.ie.z2e-rate-from-change', rateFromChange),
    ...toTargets('KMK.ESA22.ie.f3b-evaluate-powers', evaluatePowers),
    ...toTargets('KMK.ESA22.ie.f3b-evaluate-roots', evaluateRoots),
    ...toTargets('KMK.ESA22.ie.h5x-written-calculation', writtenCalculation),
    ...toTargets('KMK.ESA22.ie.t7p-read-length', iterateLengthUnit),
    ...toTargets('KMK.ESA22.ie.t7p-count-squares', countSquares),
    ...toTargets('KMK.ESA22.ie.t7p-count-cubes', countCubes),
    ...toTargets('KMK.ESA22.ie.t7p-fractional-packing', fractionalPacking),
    ...toTargets('KMK.ESA22.ie.u7y-rescale-direct', rescaleDirect),
    ...toTargets('KMK.ESA22.ie.x4h-benchmark-estimate', estimateWithBenchmark),
    ...toTargets('KMK.ESA22.ie.v6c-rectangle-area', rectangleArea),
    ...toTargets('KMK.ESA22.ie.v6c-polygon-perimeter', polygonPerimeter),
    ...toTargets('KMK.ESA22.ie.v6c-triangle-area', triangleArea),
    ...toTargets('KMK.ESA22.ie.v6c-circle-measures', circleMeasures),
    ...toTargets('KMK.ESA22.ie.v6c-rectilinear-area', rectilinearArea),
    ...toTargets('KMK.ESA22.ie.v9e-prism-volume', prismVolume),
    ...toTargets('KMK.ESA22.ie.v9e-prism-pyramid-surface', prismPyramidSurface),
    ...toTargets('KMK.ESA22.ie.v9e-solid-volume', solidVolume),
    ...toTargets('KMK.ESA22.ie.v9e-joined-volume', joinedVolume),
    ...toTargets('KMK.ESA22.ie.v9e-exposed-faces', exposedFaces),
    ...toTargets('KMK.ESA22.ie.q9g-read-lengths', readInstrumentLengths),
    ...toTargets('KMK.ESA22.ie.q9g-measure-angle', measureAngle),
    ...toTargets('KMK.ESA22.ie.q9g-compute-with-data', computeWithData),
    ...toTargets('KMK.ESA22.ie.q9g-report-precision', reportPrecision),
    ...toTargets('KMK.ESA22.ie.q3d-right-length', rightTriangleMeasure()),
    ...toTargets('KMK.ESA22.ie.q3d-similar-measures', similarTriangleMeasure()),
    ...toTargets('KMK.ESA22.ie.q3d-angle-relations', angleRelations),
    ...toTargets('KMK.ESA22.ie.r2s-form-expression', formExpression),
    ...toTargets('KMK.ESA22.ie.r2s-interpret-forms', interpretForms),
    ...toTargets('KMK.ESA22.ie.t5u-linked-percent', linkedPercent),
    ...toTargets('KMK.ESA22.ie.e9s-read-scale', readScale),
    ...toTargets('KMK.ESA22.ie.e9s-rescale', rescale),
    ...toTargets('KMK.ESA22.ie.u6d-model-linear', modelLinear),
    ...toTargets('KMK.ESA22.ie.u6d-tabulate-and-plot', tabulateAndPlot),
    ...toTargets('KMK.ESA22.ie.u6d-recover-rule', recoverRule),
    ...toTargets('KMK.ESA22.ie.p9h-find-direct-value', findDirectValue),
    ...toTargets('KMK.ESA22.ie.q3f-solve-linear-story', solveLinearStory),
    ...toTargets('KMK.ESA22.ie.q3f-scale-mixture', scaleMixture),
    ...toTargets('KMK.ESA22.ie.f6a-transform-equation', transformEquation),
    ...toTargets('KMK.ESA22.ie.q6q-determine-features', determineFeatures),
    ...toTargets('KMK.ESA22.ie.q6q-connect-equation-line', connectEquationLine),
    ...toTargets('KMK.ESA22.ie.q6q-link-values', linkValues),
    ...toTargets('KMK.ESA22.ie.h4x-interpret-slope', interpretSlope),
    ...toTargets('KMK.ESA22.ie.q9f-idealize', idealize),
    ...toTargets('KMK.ESA22.ie.h4q-predict-plane', predictPlane),
    ...toTargets('KMK.ESA22.ie.y7f-plot-polygons', plotPolygons),
    ...toTargets('KMK.ESA22.ie.y7f-plot-rigid', plotRigid),
    ...toTargets('KMK.ESA22.ie.y9y-net', drawNet),
    ...toTargets('KMK.ESA22.ie.d2a-quadrilaterals', quadrilaterals),
    ...toTargets('KMK.ESA22.ie.b7x-symmetry', symmetry),
    ...toTargets('KMK.ESA22.ie.b7x-congruent', congruent),
    ...toTargets('KMK.ESA22.ie.b7x-describe-congruence', describeCongruence),
    ...toTargets('KMK.ESA22.ie.b7x-line-relations', lineRelations),
    ...toTargets('KMK.ESA22.ie.y7z-right-length', rightTriangleMeasure()),
    ...toTargets('KMK.ESA22.ie.y7z-similar-measures', similarTriangleMeasure()),
    ...toTargets('KMK.ESA22.ie.u4s-measured-drawing', measuredDrawing),
    ...toTargets('KMK.ESA22.ie.u4s-classical-construction', classicalConstruction),
    ...toTargets('KMK.ESA22.ie.b9b-read-study-table', readStudyTable),
    ...toTargets('KMK.ESA22.ie.b9b-identify-departures', identifyDepartures),
    ...toTargets('KMK.ESA22.ie.a7h-run-simulation', runSimulation),
    ...toTargets('KMK.ESA22.ie.q6r-organize-paired-data', organizePairedData),
    ...toTargets('KMK.ESA22.ie.q6r-sort-and-graph', sortAndGraph),
    ...toTargets('KMK.ESA22.ie.v5d-center', interpretCenter),
    ...toTargets('KMK.ESA22.ie.c7z-draw-bars', drawBars),
    ...toTargets('KMK.ESA22.ie.c7z-read-bars', readBars),
    ...toTargets('KMK.ESA22.ie.v3d-observed-rate', observedRate),
    ...toTargets('KMK.ESA22.ie.x3u-simple-probability', simpleProbability)
];

const countsAndParts = defineImplementationPackage({
    id: 'counts-and-parts',
    description: 'Contrast a count of whole objects with a measured fraction of a unit in the same situation.',
    generators: [{module: 'whole-and-fraction-quantities', strategy: 'new'}],
    views: [{module: 'numbers-counts-and-parts', strategy: 'new'}]
});

const rationalPartialCalculations = defineImplementationPackage({
    id: 'rational-partial-calculations',
    description: 'Show a split operand and elicit the reasoning that recombines partial results.',
    generators: [{module: 'rational-partial-calculations', strategy: 'new'}],
    views: [{module: 'rational-partial-step-explanation', strategy: 'new'}]
});

const primeFactorDecomposition = defineImplementationPackage({
    id: 'prime-factor-decomposition',
    description: 'Record every prime factor with its multiplicity and verify the product.',
    generators: [{module: 'prime-factorization', strategy: 'new'}],
    views: [{module: 'numbers-prime-factorization', strategy: 'new'}]
});

const scientificFormChoice = defineImplementationPackage({
    id: 'scientific-form-choice',
    description: 'Ask which notation best communicates a magnitude for a specified purpose.',
    generators: [{module: 'scientific-notation-quantities', strategy: 'expand'}],
    views: [{module: 'scientific-context-form-choice', strategy: 'new'}]
});

const rationalDifferenceContext = defineImplementationPackage({
    id: 'rational-difference-context',
    description: 'Relate the sign of a difference to the order of two readings in context.',
    generators: [{module: 'rational-problem-calculations', strategy: 'reuse'}],
    views: [{module: 'rational-difference-story', strategy: 'new'}]
});

const numberSystemExtensions = defineImplementationPackage({
    id: 'number-system-extensions',
    description: 'Use subtraction and division examples to motivate extending the current number system.',
    generators: [{module: 'number-system-boundaries', strategy: 'new'}],
    views: [{module: 'numbers-extension-counterexample', strategy: 'new'}]
});

const fractionReferenceExamples = defineImplementationPackage({
    id: 'fraction-reference-examples',
    description: 'Explain the reference whole in examples involving one unit, several units or a collection.',
    generators: [{module: 'fraction-reference-quantities', strategy: 'new'}],
    views: [
        {module: 'fractions-reference-explanation', strategy: 'new'},
        {module: 'fractions-relative-share', strategy: 'new'}
    ]
});

const rationalRoundingJustification = defineImplementationPackage({
    id: 'rational-rounding-justification',
    description: 'Relate the chosen rounding place to the accuracy needed for a decision.',
    generators: [{module: 'rational-rounding-decisions', strategy: 'new'}],
    views: [{module: 'numbers-rounding-justification', strategy: 'new'}]
});

const rationalResultReview = defineImplementationPackage({
    id: 'rational-result-review',
    description: 'Check a proposed rational result and interpret it relative to its original reference.',
    generators: [{module: 'rational-problem-calculations', strategy: 'expand'}],
    views: [{module: 'rational-result-review', strategy: 'new'}]
});

const rationalUndo = defineImplementationPackage({
    id: 'rational-undo',
    description: 'Explain an inverse relationship and use it to reconstruct an input.',
    generators: [{module: 'rational-inverse-relations', strategy: 'new'}],
    views: [
        {module: 'rational-undo-explanation', strategy: 'new'},
        {module: 'rational-undo-input', strategy: 'new'}
    ]
});

const percentBarExplanation = defineImplementationPackage({
    id: 'percent-bar-explanation',
    description: 'Explain a percentage as a share of the whole using a scaled bar.',
    generators: [{module: 'percent-quantity-relations', strategy: 'reuse'}],
    views: [{module: 'percent-bar-explanation', strategy: 'new'}]
});

const elementaryPowerMeaning = defineImplementationPackage({
    id: 'elementary-power-meaning',
    description: 'Relate a power to repeated factors and a root to its defining power.',
    generators: [
        {module: 'numerical-power-expressions', strategy: 'expand'},
        {module: 'elementary-radical-relations', strategy: 'expand'}
    ],
    views: [
        {module: 'power-factor-explanation', strategy: 'new'},
        {module: 'root-index-explanation', strategy: 'new'}
    ]
});

const decimalMethodSelection = defineImplementationPackage({
    id: 'decimal-method-selection',
    description: 'Choose and describe a written method for a particular decimal calculation.',
    generators: [{module: 'decimal-method-comparison', strategy: 'new'}],
    views: [{module: 'decimal-method-selection', strategy: 'new'}]
});

const contextualUnitIteration = defineImplementationPackage({
    id: 'contextual-unit-iteration',
    description: 'Connect repeated units to a standard length, area or volume in context.',
    generators: [{module: 'unit-iteration-models', strategy: 'new'}],
    views: [{module: 'measure-repeated-unit-story', strategy: 'new'}]
});

const poweredUnitConversion = defineImplementationPackage({
    id: 'powered-unit-conversion',
    description: 'Derive area and volume conversions from the corresponding length conversion.',
    generators: [{module: 'measurement-conversion-values', strategy: 'expand'}],
    views: [{module: 'measure-conversion-bidirectional', strategy: 'expand'}]
});

const currencyValueConversion = defineImplementationPackage({
    id: 'currency-value-conversion',
    description: 'Convert between euros and cents in both directions.',
    generators: [{module: 'measurement-conversion-values', strategy: 'expand'}],
    views: [{module: 'measure-conversion-bidirectional', strategy: 'expand'}]
});

const mixedPlaneMeasures = defineImplementationPackage({
    id: 'mixed-plane-measures',
    description: 'Partition composite regions for area and trace their exposed boundaries for perimeter.',
    generators: [{module: 'mixed-plane-figures', strategy: 'new'}],
    views: [
        {module: 'measure-mixed-area', strategy: 'new'},
        {module: 'measure-mixed-boundary', strategy: 'new'}
    ]
});

const digitalPlaneMeasurement = defineImplementationPackage({
    id: 'digital-plane-measurement',
    description: 'Record the commands, selected objects and results for a plane measurement.',
    generators: [{module: 'plane-measurement-scenes', strategy: 'new'}],
    views: [{module: 'measure-plane-procedure', strategy: 'new'}]
});

const cylinderSurfacePackage = defineImplementationPackage({
    id: 'cylinder-surface',
    description: 'Unroll the curved surface of a cylinder and account for both bases.',
    generators: [{module: 'curved-solid-volume-relations', strategy: 'expand'}],
    views: [{module: 'cylinder-surface-unrolling', strategy: 'new'}]
});

const mixedSolidMeasures = defineImplementationPackage({
    id: 'mixed-solid-measures',
    description: 'Combine volumes and identify exposed surfaces at joins between unlike solids.',
    generators: [{module: 'mixed-solid-assemblies', strategy: 'new'}],
    views: [
        {module: 'mixed-solid-volume', strategy: 'new'},
        {module: 'mixed-solid-surface', strategy: 'new'}
    ]
});

const digitalSolidMeasurement = defineImplementationPackage({
    id: 'digital-solid-measurement',
    description: 'Record the construction and commands used to measure volume or surface area.',
    generators: [{module: 'solid-measurement-scenes', strategy: 'new'}],
    views: [{module: 'measure-solid-procedure', strategy: 'new'}]
});

const digitalLengthReadings = defineImplementationPackage({
    id: 'digital-length-readings',
    description: 'Read distances from a digital instrument with a specified reference point.',
    generators: [{module: 'laser-distance-observations', strategy: 'new'}],
    views: [{module: 'measure-laser-reading', strategy: 'new'}]
});

const measurementSourceDecisions = defineImplementationPackage({
    id: 'measurement-source-decisions',
    description: 'Extract relevant measurements and judge the method and result against a practical constraint.',
    generators: [{module: 'contextual-measurement-sources', strategy: 'new'}],
    views: [
        {module: 'measure-source-extraction', strategy: 'new'},
        {module: 'measure-method-fitness', strategy: 'new'},
        {module: 'measure-outcome-judgment', strategy: 'new'}
    ]
});

const digitalFigureMeasurement = defineImplementationPackage({
    id: 'digital-figure-measurement',
    description: 'Use a digital construction to check a derived length or angle.',
    generators: [{module: 'figure-measurement-scenes', strategy: 'new'}],
    views: [{module: 'measure-figure-procedure', strategy: 'new'}]
});

const variableUse = defineImplementationPackage({
    id: 'variable-use',
    description: 'Use and illustrate a letter as an unknown, a general number or a variable quantity.',
    generators: [{module: 'algebra-variable-models', strategy: 'expand'}],
    views: [
        {module: 'algebra-variable-role-use', strategy: 'new'},
        {module: 'algebra-variable-role-example', strategy: 'new'}
    ]
});

const contextualExpressionRewrite = defineImplementationPackage({
    id: 'contextual-expression-rewrite',
    description: 'Transform an expression and preserve the meaning of its terms in context.',
    generators: [{module: 'algebra-score-context-equivalence', strategy: 'reuse'}],
    views: [{module: 'algebra-contextual-expression-rewrite', strategy: 'new'}]
});

const percentGrowthSheet = defineImplementationPackage({
    id: 'percent-growth-sheet',
    description: 'Build a spreadsheet that tracks the reference amount for each percentage change.',
    generators: [{module: 'multistep-percent-relations', strategy: 'reuse'}],
    views: [{module: 'linked-percentage-sheet', strategy: 'new'}]
});

const scalePlanFromMeasures = defineImplementationPackage({
    id: 'scale-plan-from-measures',
    description: 'Construct a plan from written dimensions at a specified scale.',
    generators: [{module: 'scale-drawing-reproductions', strategy: 'reuse'}],
    views: [{module: 'scale-plan-construction', strategy: 'new'}]
});

const everydayFunctionTranslations = defineImplementationPackage({
    id: 'everyday-function-translations',
    description: 'Translate an everyday dependency between words, value tables and plots.',
    generators: [{module: 'everyday-function-records', strategy: 'new'}],
    views: [
        {module: 'function-record-description', strategy: 'new'},
        {module: 'function-record-construction', strategy: 'new'},
        {module: 'function-record-transfer', strategy: 'new'}
    ]
});

const directInverseContrast = defineImplementationPackage({
    id: 'direct-inverse-contrast',
    description: 'Use a constant ratio and a constant product to distinguish two relationships.',
    generators: [{module: 'proportional-dependence-pairs', strategy: 'new'}],
    views: [{module: 'proportional-dependence-classification', strategy: 'new'}]
});

const inverseProportionalApplications = defineImplementationPackage({
    id: 'inverse-proportional-applications',
    description: 'Find a missing amount or build a model from a fixed product in context.',
    generators: [{module: 'fixed-product-quantities', strategy: 'new'}],
    views: [
        {module: 'inverse-proportion-value', strategy: 'new'},
        {module: 'inverse-proportion-model', strategy: 'new'}
    ]
});

const practicalModelSheet = defineImplementationPackage({
    id: 'practical-model-sheet',
    description: 'Set up a spreadsheet model and use it to answer a practical question.',
    generators: [{module: 'practical-function-assignments', strategy: 'new'}],
    views: [{module: 'practical-model-sheet', strategy: 'new'}]
});

const linearEquationMethods = defineImplementationPackage({
    id: 'linear-equation-methods',
    description: 'Solve linear equations by trials, intersections or digital algebra and compare methods.',
    generators: [{module: 'single-variable-affine-equations', strategy: 'expand'}],
    views: [
        {module: 'linear-equation-trials', strategy: 'new'},
        {module: 'linear-equation-intersection', strategy: 'new'},
        {module: 'affine-equation-tool-steps', strategy: 'new'},
        {module: 'affine-solution-method-choice', strategy: 'new'}
    ]
});

const affineFeatureCorrespondence = defineImplementationPackage({
    id: 'affine-feature-correspondence',
    description: 'Identify the same rate and intercept across a rule, graph and table.',
    generators: [{module: 'signed-affine-quantity', strategy: 'reuse'}],
    views: [{module: 'affine-parameter-crosswalk', strategy: 'new'}]
});

const linearContextApplication = defineImplementationPackage({
    id: 'linear-context-application',
    description: 'Interpret predictions and inverse values of a supplied linear model within its domain.',
    generators: [{module: 'signed-affine-quantity', strategy: 'expand'}],
    views: [
        {module: 'affine-context-prediction', strategy: 'new'},
        {module: 'affine-context-inversion', strategy: 'new'}
    ]
});

const linearContextInvention = defineImplementationPackage({
    id: 'linear-context-invention',
    description: 'Create a situation consistent with a given rate, intercept and domain.',
    generators: [{module: 'signed-affine-quantity', strategy: 'reuse'}],
    views: [{module: 'affine-situation-invention', strategy: 'new'}]
});

const geometricSceneDescription = defineImplementationPackage({
    id: 'geometric-scene-description',
    description: 'Identify geometric features and explain spatial relationships in a real scene.',
    generators: [{module: 'geometric-idealization-scenes', strategy: 'expand'}],
    views: [
        {module: 'geometry-scene-naming', strategy: 'new'},
        {module: 'geometry-scene-relations', strategy: 'new'}
    ]
});

const solidMotionPrediction = defineImplementationPackage({
    id: 'solid-motion-prediction',
    description: 'Predict where a marked feature of a solid moves and how it faces.',
    generators: [{module: 'solid-rigid-motions', strategy: 'new'}],
    views: [{module: 'solid-motion-prediction', strategy: 'new'}]
});

const coordinateDilationDrawing = defineImplementationPackage({
    id: 'coordinate-dilation-drawing',
    description: 'Construct a coordinate image from a center and scale factor.',
    generators: [{module: 'plane-transformation-relations', strategy: 'reuse'}],
    views: [{module: 'dilation-image-drawing', strategy: 'new'}]
});

const digitalCoordinateImages = defineImplementationPackage({
    id: 'digital-coordinate-images',
    description: 'Record vertex entries and transformation commands alongside the resulting image.',
    generators: [{module: 'plane-transformation-relations', strategy: 'reuse'}],
    views: [{module: 'coordinate-image-commands', strategy: 'new'}]
});

const identifyNetSolid = defineImplementationPackage({
    id: 'identify-net-solid',
    description: 'Infer the folded solid from face shapes and adjacencies in a net.',
    generators: [{module: 'polyhedral-nets', strategy: 'reuse'}],
    views: [{module: 'solid-from-net', strategy: 'new'}]
});

const specifiedSolidModels = defineImplementationPackage({
    id: 'specified-solid-models',
    description: 'Construct and recognize scaled physical or digital models of prisms and pyramids.',
    generators: [{module: 'dimensioned-solid-models', strategy: 'new'}],
    views: [
        {module: 'assemble-specified-solid', strategy: 'new'},
        {module: 'identify-model-solid', strategy: 'new'}
    ]
});

const angleSizeClasses = defineImplementationPackage({
    id: 'angle-size-classes',
    description: 'Classify angles using right and straight angles as benchmarks.',
    generators: [{module: 'angle-measurement', strategy: 'expand'}],
    views: [{module: 'classify-angle-opening', strategy: 'new'}]
});

const triangleDualClassification = defineImplementationPackage({
    id: 'triangle-dual-classification',
    description: 'Classify the same triangle by sides and angles, justifying both judgments.',
    generators: [{module: 'shape-classify-attributes', strategy: 'expand'}],
    views: [{module: 'triangle-dual-classification', strategy: 'new'}]
});

const solidFamilyClassification = defineImplementationPackage({
    id: 'solid-family-classification',
    description: 'Sort solids by their bases, faces, edges and curved surfaces.',
    generators: [{module: 'solid-family-attributes', strategy: 'new'}],
    views: [{module: 'classify-solid-properties', strategy: 'new'}]
});

const linePositionDescription = defineImplementationPackage({
    id: 'line-position-description',
    description: 'Describe how the specified lines in a configuration meet or run parallel.',
    generators: [{module: 'geometry-primitives', strategy: 'expand'}],
    views: [{module: 'describe-line-position', strategy: 'new'}]
});

const theoremLedConstructions = defineImplementationPackage({
    id: 'theorem-led-constructions',
    description: 'Construct a figure using the Pythagorean theorem or similarity and verify the constraints.',
    generators: [{module: 'theorem-construction-constraints', strategy: 'new'}],
    views: [
        {module: 'construct-with-pythagoras', strategy: 'new'},
        {module: 'construct-with-similarity', strategy: 'new'}
    ]
});

const surveyOutputAnalysis = defineImplementationPackage({
    id: 'survey-output-analysis',
    description: 'Connect individual survey records with grouped output, charts and claims about a sample.',
    generators: [{module: 'survey-output', strategy: 'new'}],
    views: [
        {module: 'survey-output-interpretation', strategy: 'new'},
        {module: 'survey-linked-table-chart', strategy: 'new'}
    ]
});

const simulationRunDecision = defineImplementationPackage({
    id: 'simulation-run-decision',
    description: 'Compare simulation runs and relate the pooled estimate to a stated benchmark.',
    generators: [{module: 'chance-frequency-estimate', strategy: 'expand'}],
    views: [{module: 'simulation-run-decision', strategy: 'new'}]
});

const observedRange = defineImplementationPackage({
    id: 'observed-range',
    description: 'Interpret the endpoints and spread of an observed data set.',
    generators: [{module: 'numerical-data', strategy: 'expand'}],
    views: [{module: 'contextual-range-summary', strategy: 'new'}]
});

const categoryShares = defineImplementationPackage({
    id: 'category-shares',
    description: 'Construct and interpret sectors whose sizes represent category shares.',
    generators: [{module: 'category-shares', strategy: 'new'}],
    views: [
        {module: 'pie-chart-draw', strategy: 'new'},
        {module: 'pie-chart-read', strategy: 'new'}
    ]
});

const timeSeriesDisplays = defineImplementationPackage({
    id: 'time-series-displays',
    description: 'Plot successive observations and interpret change over a stated interval.',
    generators: [{module: 'dated-observations', strategy: 'new'}],
    views: [
        {module: 'time-series-draw', strategy: 'new'},
        {module: 'time-series-read', strategy: 'new'}
    ]
});

const spreadsheetChartPreview = defineImplementationPackage({
    id: 'spreadsheet-chart-preview',
    description: 'Link a chart to its source range and interpret the result of the selected settings.',
    generators: [{module: 'chart-source-ranges', strategy: 'new'}],
    views: [{module: 'chart-settings-preview', strategy: 'new'}]
});

const mediaChartFraming = defineImplementationPackage({
    id: 'media-chart-framing',
    description: 'Evaluate how axis choices and the headline influence a reader’s interpretation.',
    generators: [{module: 'statistical-graphs', strategy: 'expand'}],
    views: [{module: 'media-chart-critique', strategy: 'new'}]
});

const everydayChanceAccounts = defineImplementationPackage({
    id: 'everyday-chance-accounts',
    description: 'Describe events, possible outcomes and the likelihoods reported in everyday examples.',
    generators: [{module: 'everyday-chance-cases', strategy: 'new'}],
    views: [
        {module: 'everyday-event-description', strategy: 'new'},
        {module: 'reported-risk-description', strategy: 'new'}
    ]
});

const trialCountReliability = defineImplementationPackage({
    id: 'trial-count-reliability',
    description: 'Compare variation across repeated batches of different sizes.',
    generators: [{module: 'trial-count-comparison', strategy: 'new'}],
    views: [{module: 'trial-count-interpretation', strategy: 'new'}]
});

const simpleEventWeights = defineImplementationPackage({
    id: 'simple-event-weights',
    description: 'Combine outcome probabilities for an event and express the calculation in a spreadsheet.',
    generators: [{module: 'finite-event-weights', strategy: 'new'}],
    views: [
        {module: 'simple-event-sum', strategy: 'new'},
        {module: 'probability-formula', strategy: 'new'}
    ]
});

// Survey planning and observation logs share packages with Primary. Recheck equivalence
// when both definitions in each pair become active.

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos('KMK.ESA22.ie.s7d-use-counts-and-parts', useCountsAndParts, countsAndParts,
        'Read how many objects are available and how many equal parts of a measured unit are used. ' +
        'Express both quantities with suitable numerals and units.'),
    ...toImplementationTodos('KMK.ESA22.ie.t4y-explain-partial-steps', explainPartialSteps, rationalPartialCalculations,
        'Show an informal calculation in stages, splitting a term, factor or dividend. ' +
        'Explain how each partial value contributes to the same result.'),
    ...toImplementationTodos('KMK.ESA22.ie.t4x-prime-product', primeProduct, primeFactorDecomposition,
        'Show repeated factors in a prime product and check the product against the original number.'),
    ...toImplementationTodos('KMK.ESA22.ie.c3t-choose-scientific-form', chooseScientificForm, scientificFormChoice,
        'Read the required use, choose a notation and express the same value exactly. ' +
        'Explain the tradeoff between compact comparison and direct reading.'),
    ...toImplementationTodos('KMK.ESA22.ie.f5h-change-story', changeStory, rationalDifferenceContext,
        'Assign the initial and final readings to the two operands. ' +
        'Describe the setting and explain how reversing the readings changes the sign of the difference in the same unit.'),
    ...toImplementationTodos('KMK.ESA22.ie.g4a-need-integers', needIntegers, numberSystemExtensions,
        'Give a pair of natural numbers with a negative difference and explain why it forces a move to integers.'),
    ...toImplementationTodos('KMK.ESA22.ie.g4a-need-fractions', needFractions, numberSystemExtensions,
        'Choose nondivisible integer inputs and justify why their quotient lies outside the integers but belongs to the rationals.'),
    ...toImplementationTodos('KMK.ESA22.ie.e2b-explain-reference-whole', explainReferenceWhole, fractionReferenceExamples,
        'Give an example partitioning one whole. ' +
        'In the comparison case give two whole sizes and explain why the same fraction describes different amounts. ' +
        'Name the equal parts and the count taken.'),
    ...toImplementationTodos('KMK.ESA22.ie.e2b-parts-of-several', partsOfSeveral, fractionReferenceExamples,
        'Describe an example such as seven fourths assembled across two equal bars. ' +
        'Identify the unit whole, quarters taken and any complete wholes.'),
    ...toImplementationTodos('KMK.ESA22.ie.e2b-relative-share', relativeShare, fractionReferenceExamples,
        'Compare collections with different totals but the same share. ' +
        'Explain how each chosen count relates to its own total.'),
    ...toImplementationTodos('KMK.ESA22.ie.f4p-round-for-purpose', roundForPurpose, rationalRoundingJustification,
        'Read the acceptable error or practical decision, name the coarsest adequate place, round the input and explain why the precision suffices.'),
    ...toImplementationTodos('KMK.ESA22.ie.c6p-check-and-interpret', checkAndInterpret, rationalResultReview,
        'Recompute a proposed value independently, judge its correctness and explain its sign and magnitude against an original reference. ' +
        'In the story case use the required units and named constraint.'),
    ...toImplementationTodos('KMK.ESA22.ie.e5c-reverse-addition', reverseAddition, rationalUndo,
        'Give a signed rational example and trace adding then subtracting the same amount, explaining the return to the start.'),
    ...toImplementationTodos('KMK.ESA22.ie.e5c-recover-input', undoOperation, rationalUndo,
        'Start from a known result and the operation on the input. ' +
        'Supply the inverse equation, solve for the input and justify the reversal. ' +
        'Multipliers and divisors must be nonzero.'),
    ...toImplementationTodos('KMK.ESA22.ie.z2e-justify-share', justifyShare, percentBarExplanation,
        'Use the marked whole, part and percent scale to explain why an amount corresponds to a given number per hundred.'),
    ...toImplementationTodos('KMK.ESA22.ie.f3b-explain-power', explainPower, elementaryPowerMeaning,
        'Translate a supplied positive integer power into equal factors and explain which number is repeated and how many times.'),
    ...toImplementationTodos('KMK.ESA22.ie.f3b-explain-root', explainRoot, elementaryPowerMeaning,
        'Justify the radical value with its defining square or cube. ' +
        'Explain the sign convention and how the index determines the power.'),
    ...toImplementationTodos('KMK.ESA22.ie.h5x-select-and-describe', selectAndDescribe, decimalMethodSelection,
        'Select an applicable procedure from competing methods for a decimal calculation. ' +
        'Describe its steps in order and justify the placement of the decimal point.'),
    ...toImplementationTodos('KMK.ESA22.ie.t7p-contextual-iteration', contextualIteration, contextualUnitIteration,
        'Use a strip, floor tile or packing block specified in a story to find the number of repeated units and convert that count to a standard measure using the supplied scale.'),
    ...toImplementationTodos('KMK.ESA22.ie.u7y-powered-units', poweredUnits, poweredUnitConversion,
        'Convert a surface or solid measure. Exhibit the square or cube of the linear ratio in the solution.'),
    ...toImplementationTodos('KMK.ESA22.ie.u7y-convert-currency', convertCurrency, currencyValueConversion,
        'Give an equivalent price using the requested denomination, preserving cents.'),
    ...toImplementationTodos('KMK.ESA22.ie.v6c-composite-area', compositeArea, mixedPlaneMeasures,
        'Expose base, height and diameter as needed. ' +
        'Partition the plan, then add nonoverlapping areas using the correct circular fraction.'),
    ...toImplementationTodos('KMK.ESA22.ie.v6c-composite-boundary', compositeBoundary, mixedPlaneMeasures,
        'Trace exposed edges and arcs. Exclude joins, recover unlabelled edges and sum the exterior lengths.'),
    ...toImplementationTodos('KMK.ESA22.ie.v6c-digital-measure', measurePlaneDigitally, digitalPlaneMeasurement,
        'Produce an ordered construction and measurement record, distinguishing a filled region from its boundary. ' +
        'Name the selected objects, commands and resulting measure with units.'),
    ...toImplementationTodos('KMK.ESA22.ie.v9e-cylinder-surface', cylinderSurface, cylinderSurfacePackage,
        'Unroll the lateral surface. Use circumference for its width and include both disks in the total.'),
    ...toImplementationTodos('KMK.ESA22.ie.v9e-mixed-volume', mixedVolume, mixedSolidMeasures,
        'Apply each component formula with the correct height, then add nonoverlapping volumes.'),
    ...toImplementationTodos('KMK.ESA22.ie.v9e-mixed-surface', mixedSurface, mixedSolidMeasures,
        'Match the footprints at each join, remove both hidden regions and sum the remaining plane or curved surfaces.'),
    ...toImplementationTodos('KMK.ESA22.ie.v9e-digital-measure', measureSolidDigitally, digitalSolidMeasurement,
        'Produce an ordered construction and measurement record, distinguishing exposed surface from enclosed volume. ' +
        'Name the selected objects, commands and resulting measure with units.'),
    ...toImplementationTodos('KMK.ESA22.ie.q9g-digital-readings', digitalReadings, digitalLengthReadings,
        'Read a digital rangefinder from its indicated reference point and record the displayed distance in metres, preserving the decimal places.'),
    ...toImplementationTodos('KMK.ESA22.ie.q9g-source-extraction', sourceExtraction, measurementSourceDecisions,
        'Identify the required dimensions or masses in a printed table or digital specification with distractors. ' +
        'Preserve units and explain what each value measures.'),
    ...toImplementationTodos('KMK.ESA22.ie.q9g-evaluate-method', evaluateMethod, measurementSourceDecisions,
        'Compare the range, resolution and setup with the stated purpose and justify whether the proposed procedure is fit.'),
    ...toImplementationTodos('KMK.ESA22.ie.q9g-evaluate-outcome', evaluateOutcome, measurementSourceDecisions,
        'Compare a computed value with a capacity, clearance or tolerance, then explain whether the conclusion follows in context.'),
    ...toImplementationTodos('KMK.ESA22.ie.q3d-digital-measure', measureFigureDigitally, digitalFigureMeasurement,
        'Produce an ordered construction and measurement record, constructing the missing segment or angle before checking the measure. ' +
        'Name the selected objects, commands and resulting measure with units.'),
    ...toImplementationTodos('KMK.ESA22.ie.r7q-use-roles', useRoles, variableUse,
        'Use the stated situation to write a condition for one unknown, an identity over a domain or a relation with a varying input. ' +
        'Identify the letter and allowed values.'),
    ...toImplementationTodos('KMK.ESA22.ie.r7q-give-examples', giveExamples, variableUse,
        'Invent an example for the named role and state exactly what the letter stands for. ' +
        'Explain what fixes it, what is arbitrary or what may change.'),
    ...toImplementationTodos('KMK.ESA22.ie.r2s-rewrite-expression', rewriteExpression, contextualExpressionRewrite,
        'Use the adjustment described in words to complete the given starting-score expression and rewrite it in collected form. ' +
        'Show the transformation and keep the starting value symbolic.'),
    ...toImplementationTodos('KMK.ESA22.ie.t5u-percent-tool', percentTool, percentGrowthSheet,
        'Read the rate and base assumptions. ' +
        'Write the cell formulas and resulting amounts for the displayed stages, preserving the original base when required.'),
    ...toImplementationTodos('KMK.ESA22.ie.e9s-draw-from-measures', drawFromMeasures, scalePlanFromMeasures,
        'Read the actual dimensions of the park or garden and the scale from prose alone. ' +
        'Draw the footprint on a blank grid. ' +
        'Show a labeled scale key and check the lengths against the given units.'),
    ...toImplementationTodos('KMK.ESA22.ie.u6d-put-into-words', putIntoWords, everydayFunctionTranslations,
        'Read the displayed record, name the changing quantities and describe how the output depends on the input. ' +
        'Supply a checkable pair with units.'),
    ...toImplementationTodos('KMK.ESA22.ie.u6d-build-records', buildRecords, everydayFunctionTranslations,
        'Read a rule in words, complete the corresponding table and draw the matching plot. ' +
        'For a tool exercise, specify input columns and axes in the supplied graphing panel.'),
    ...toImplementationTodos('KMK.ESA22.ie.u6d-transfer-records', transferRecords, everydayFunctionTranslations,
        'Read the plotted values to fill the missing table rows and plot different rows as missing points. ' +
        'In the graphing panel, identify the coordinates and choose the table columns for the plot.'),
    ...toImplementationTodos('KMK.ESA22.ie.p9h-classify-dependence', classifyDependence, directInverseContrast,
        'Use the story conditions to complete the missing data pairs, then show that one ratio and the other product stay constant. ' +
        'Name each relationship.'),
    ...toImplementationTodos('KMK.ESA22.ie.p9h-find-inverse-value', findInverseValue, inverseProportionalApplications,
        'A story specifies equal work or distance and one positive input and output. ' +
        'Calculate the invariant product and divide by the new input. ' +
        'State the unit.'),
    ...toImplementationTodos('KMK.ESA22.ie.q3f-model-inverse', modelInverse, inverseProportionalApplications,
        'Choose the quantities and admissible values. ' +
        'Derive a fixed-product equation from constraints such as a fixed route and a new speed. ' +
        'Solve and report the time with units.'),
    ...toImplementationTodos('KMK.ESA22.ie.q3f-use-digital-model', useDigitalModel, practicalModelSheet,
        'Select the relevant quantities from the situation. ' +
        'Specify the sheet formula, complete the input and output cells and answer the question with units.'),
    ...toImplementationTodos('KMK.ESA22.ie.f6a-solve-by-trials', solveByTrials, linearEquationMethods,
        'Use successive candidate values in both sides. ' +
        'Record the results, refine the choices and identify equality. ' +
        'Use a bounded search with an attainable exact root. ' +
        'In the sheet, enter formulas for the two sides in adjacent columns and identify the matching row.'),
    ...toImplementationTodos('KMK.ESA22.ie.f6a-solve-graphically', solveGraphically, linearEquationMethods,
        'Plot each side on the same scaled axes. ' +
        'Locate the exact intersection, give its input as the solution and check it. ' +
        'For software, specify the two plot entries and intersection output.'),
    ...toImplementationTodos('KMK.ESA22.ie.f6a-solve-with-algebra-tool', solveWithAlgebraTool, linearEquationMethods,
        'Fill the missing command and transformed equality in the shown algebra workspace. ' +
        'Preserve the solution while isolating the variable and verify it.'),
    ...toImplementationTodos('KMK.ESA22.ie.f6a-compare-methods', compareMethods, linearEquationMethods,
        'For the given equation, required accuracy and available grid, recommend a method and justify how another would differ in precision or effort.'),
    ...toImplementationTodos('KMK.ESA22.ie.q6q-identify-parameters', identifyParameters, affineFeatureCorrespondence,
        'Mark the coefficient and constant in the rule. ' +
        'Explain which differences in the table and which rise, run and intercept on the graph exhibit them.'),
    ...toImplementationTodos('KMK.ESA22.ie.f5p-predict-quantity', predictQuantity, linearContextApplication,
        'Use a stated input inside the model interval. ' +
        'Evaluate the rule and explain the result with units and sign in the situation.'),
    ...toImplementationTodos('KMK.ESA22.ie.f5p-recover-input', recoverFunctionInput, linearContextApplication,
        'Identify the required output from the situation. ' +
        'Work backward from a stated nonconstant rule, verify the input lies in the model interval and explain its meaning with units.'),
    ...toImplementationTodos('KMK.ESA22.ie.b2y-invent-situation', inventSituation, linearContextInvention,
        'Show only the rule. ' +
        'Name two plausible quantities with units, describe the starting amount and signed change, choose a sensible domain and verify an example. ' +
        'Accept any coherent story.'),
    ...toImplementationTodos('KMK.ESA22.ie.q9f-name-features', nameFeatures, geometricSceneDescription,
        'Mark a feature on a scene and ask for the geometric name. ' +
        'Show why a corner, direction, edge, opening, face or object fits it.'),
    ...toImplementationTodos('KMK.ESA22.ie.q9f-describe-relations', describeRelations, geometricSceneDescription,
        'Indicate the relevant edges or faces in a building or street scene. ' +
        'Require their relation in words and cite geometric evidence.'),
    ...toImplementationTodos('KMK.ESA22.ie.h4q-predict-space', predictSpace, solidMotionPrediction,
        'Use a directional marker on a solid with a given axis, mirror plane or displacement. ' +
        'Predict the new location and facing of the marker, then explain.'),
    ...toImplementationTodos('KMK.ESA22.ie.y7f-plot-dilation', plotDilation, coordinateDilationDrawing,
        'Show the center and scale factor. Plot all image vertices and join them, preserving rays from the center.'),
    ...toImplementationTodos('KMK.ESA22.ie.y7f-plot-digitally', plotDigitally, digitalCoordinateImages,
        'Provide vertex entries and an ordered transform command plus a labelled image. ' +
        'Verify correspondence between the construction record and the result.'),
    ...toImplementationTodos('KMK.ESA22.ie.y9y-identify-net', identifyNet, identifyNetSolid,
        'Distinguish possible closed solids from the numbers and shapes of faces and the joins on folding.'),
    ...toImplementationTodos('KMK.ESA22.ie.y9y-construct-model', constructModel, specifiedSolidModels,
        'Build a frame with edges and joins or give a reproducible digital solid with labelled dimensions. ' +
        'Show the correspondence to the specified bases and apex or lateral edges.'),
    ...toImplementationTodos('KMK.ESA22.ie.y9y-identify-model', identifyModel, specifiedSolidModels,
        'Use a frame or rendered model to name the solid and identify its base or bases.'),
    ...toImplementationTodos('KMK.ESA22.ie.d2a-angles', classifyAngles, angleSizeClasses,
        'Use a marked angle, including straight and reflex cases, to classify the opening with reference to right and straight angles.'),
    ...toImplementationTodos('KMK.ESA22.ie.d2a-triangles', classifyTriangles, triangleDualClassification,
        'Read side and angle markings on the same triangle. ' +
        'State both its side and angle classes and explain each judgment in writing.'),
    ...toImplementationTodos('KMK.ESA22.ie.d2a-solids', classifySolids, solidFamilyClassification,
        'Sort varied, tilted examples by defining properties, distinguishing curved surfaces, the number of bases and whether edges meet at an apex.'),
    ...toImplementationTodos('KMK.ESA22.ie.b7x-position', describePosition, linePositionDescription,
        'Name the relevant lines and explain whether they intersect and how, including the perpendicular case.'),
    ...toImplementationTodos('KMK.ESA22.ie.y7z-construct-pythagoras', constructPythagoras, theoremLedConstructions,
        'Construct a segment of prescribed squared length from given legs. ' +
        'Retain the right-angle and length marks, then verify the square relation. ' +
        'Leave instrument marks or a reproducible digital command sequence.'),
    ...toImplementationTodos('KMK.ESA22.ie.y7z-construct-similarity', constructSimilarity, theoremLedConstructions,
        'Construct a similar triangle to scale with corresponding angles and sides marked. ' +
        'Check the common scale factor. ' +
        'Leave instrument marks or a reproducible digital command sequence.'),
    ...toImplementationTodos('KMK.ESA22.ie.b9b-analyze-output', analyzeOutput, surveyOutputAnalysis,
        'Trace the filtered rows or plotted categories and cite the denominator and count that support or refute the claim.'),
    ...toImplementationTodos('KMK.ESA22.ie.a7h-compare-runs', compareRuns, simulationRunDecision,
        'Use pooled hits and valid trial totals to decide whether an event looks more likely than a stated benchmark. ' +
        'Explain the effect of variation across runs.'),
    ...toImplementationTodos('KMK.ESA22.ie.h6d-plan-survey', planSurvey, primarySurveyPlanning,
        'State whom to ask, write a neutral question admitting varied answers and specify how each answer will be recorded.'),
    ...toImplementationTodos('KMK.ESA22.ie.q6r-record-observations', recordObservations, primaryObservationRecords,
        'Transfer a sequence of readings or responses to a headed table, retaining order and repeated values.'),
    ...toImplementationTodos('KMK.ESA22.ie.q6r-digital-records', digitalRecords, surveyOutputAnalysis,
        'Select the value column, specify a tally formula or grouped counts and draw the chart linked to the indicated source cells.'),
    ...toImplementationTodos('KMK.ESA22.ie.v5d-extremes-range', extremesRange, observedRange,
        'Order the observations, identify the least and greatest values, subtract and explain both endpoints and the observed spread in context.'),
    ...toImplementationTodos('KMK.ESA22.ie.c7z-draw-sectors', drawSectors, categoryShares,
        'Use the category shares to partition a circle proportionally and label all sectors.'),
    ...toImplementationTodos('KMK.ESA22.ie.c7z-draw-series', drawSeries, timeSeriesDisplays,
        'Place dated measurements on labeled axes and join them in time order.'),
    ...toImplementationTodos('KMK.ESA22.ie.c7z-read-sectors', readSectors, categoryShares,
        'State the share of the whole represented by a labeled sector and explain the denominator.'),
    ...toImplementationTodos('KMK.ESA22.ie.c7z-read-series', readSeries, timeSeriesDisplays,
        'Describe a change and identify its time interval from the joined observations.'),
    ...toImplementationTodos('KMK.ESA22.ie.c7z-digital-chart', digitalChart, spreadsheetChartPreview,
        'Mark source cells and chart settings, sketch the resulting chart and interpret a requested feature in terms of its source values.'),
    ...toImplementationTodos('KMK.ESA22.ie.a7b-critique-framing', critiqueFraming, mediaChartFraming,
        'Use the axis baselines and counts to explain the impression created, infer a plausible purpose from the headline and describe an effect on readers.'),
    ...toImplementationTodos('KMK.ESA22.ie.g6y-specify-random-event', specifyRandomEvent, everydayChanceAccounts,
        'Name the repeatable situation, its possible outcomes and the outcomes that constitute the event.'),
    ...toImplementationTodos('KMK.ESA22.ie.g6y-media-description', mediaDescription, everydayChanceAccounts,
        'Read a short forecast or risk headline, specify whose event over what interval is represented and restate its likelihood without implying certainty.'),
    ...toImplementationTodos('KMK.ESA22.ie.v3d-stability', stability, trialCountReliability,
        'Compare the spread of estimates across repeated small and large batches under one fixed chance model. ' +
        'Explain why more trials usually help and why an individual estimate can still move away.'),
    ...toImplementationTodos('KMK.ESA22.ie.x3u-weighted-event', weightedEvent, simpleEventWeights,
        'Select the outcomes that constitute the event and add their supplied weights.'),
    ...toImplementationTodos('KMK.ESA22.ie.x3u-digital-probability', digitalProbability, simpleEventWeights,
        'Complete the formula for a highlighted spreadsheet cell using the relevant outcome rows, then report the event probability.')
];

const simpleInterest = defineOntologyPackage({
    id: 'simple-interest',
    description: 'Distinguish interest on a fixed principal from percentage changes applied to a changing balance.',
    changes: [{dimension: 'Area', entities: ['SimpleInterest']}]
});

const turnAngleScale = defineOntologyPackage({
    id: 'turn-angle-scale',
    description: 'Represent the magnitude of an angle as a fraction of a complete turn.',
    changes: [{dimension: 'Scope', entities: ['TurnScale']}]
});

const obliqueSolidRepresentations = defineOntologyPackage({
    id: 'oblique-solid-representations',
    description: 'Describe a drawing with a front face in true shape and receding edges at a specified angle and scale.',
    changes: [{dimension: 'Scope', entities: ['ObliqueDrawing']}]
});

export const ontologyTodos: OntologyTodo[] = [
    toOntologyTodo('KMK.ESA22.ie.z2e', 'Calculate simple interest', simpleInterest,
        'Explain how a fixed principal, annual rate and term determine the interest earned.'),
    toOntologyTodo('KMK.ESA22.ie.u7y', 'Choose a suitable measurement unit', measurementUnitChoice,
        'Justify a unit for a duration, mass, price, length, area, volume or angle given its purpose and magnitude.'),
    toOntologyTodo('KMK.ESA22.ie.u7y', 'Convert between turns and degrees', turnAngleScale,
        'Express the same rotation in degrees and as a fraction of a full turn.'),
    toOntologyTodo('KMK.ESA22.ie.x4h', 'Recall and use a familiar benchmark', everydayMeasureBenchmarks,
        'Supply a typical magnitude from everyday experience and use it to judge a proposed measurement.'),
    toOntologyTodo('KMK.ESA22.ie.t5u', 'Model the balance under simple interest', simpleInterest,
        'Show how the original principal and equal interest increments determine the balance over several periods.'),
    toOntologyTodo('KMK.ESA22.ie.y9y', 'Draw an oblique projection', obliqueSolidRepresentations,
        'Draw a prism or pyramid using the specified front face, receding direction and depth scale.'),
    toOntologyTodo('KMK.ESA22.ie.y9y', 'Read an oblique drawing', obliqueSolidRepresentations,
        'Identify the solid, its base and hidden faces from a drawing of a prism or pyramid.')
];

export const beyondScope: BeyondScopeEntry[] = [
    {
        standardId: 'KMK.ESA22.ie.f5h',
        title: 'Calculate entirely mentally',
        description: 'A written result or explanation cannot establish whether the learner used paper or a calculator. ' +
        'Retain the result and observable strategy in separate exercises.'
    },
    {
        standardId: 'KMK.ESA22.ie.q9g',
        title: 'Take measurements independently',
        description: 'A static artifact cannot establish which locations were sampled, whether the instrument was aligned or tared, or whether the learner operated the device independently.'
    },
    {
        standardId: 'KMK.ESA22.ie.q6r',
        title: 'Collect data in the field',
        description: 'A completed record can be checked for structure. ' +
        'It cannot verify that the learner collected these measurements, contacted people or retrieved records independently.'
    },
    {
        standardId: 'KMK.ESA22.ie.v3d',
        title: 'Conduct physical random trials',
        description: 'An image can support an estimate from a recorded sequence. ' +
        'It cannot establish that the learner performed the trials fairly or recorded them as they occurred.'
    }
];

export const equivalentTargets: TargetEquivalence[] = [
    {
        targets: ['KMK.P22.i1.x2f-count-squares', 'KMK.ESA22.ie.t7p-count-squares'],
        reason: 'Both definitions require the same square count on a tiling at these unit scales. ' +
        'Primary explanation and ESA contextual modelling are separate.'
    },
    {
        targets: ['KMK.P22.i1.x2f-count-cubes', 'KMK.ESA22.ie.t7p-count-cubes'],
        reason: 'Both count the same unit-cube packings. Neither calls for a volume formula or an explanation of the unit.'
    },
    {
        targets: ['KMK.P22.i1.f3r-convert-measures', 'KMK.ESA22.ie.u7y-rescale-direct'],
        reason: 'Both convert a given measure by a power of ten or a factor of sixty. ' +
        'Currency, area and volume unit powers, and choosing a unit are separate tasks.'
    },
    {
        targets: ['KMK.P22.i1.d2a-estimate-with-reference', 'KMK.ESA22.ie.x4h-benchmark-estimate'],
        reason: 'Both estimates rely on the same supplied everyday reference at a stated scale. ' +
        'Independent benchmark recall and checking a proposed result remain separate.'
    },
    {
        targets: ['KMK.ESA22.ie.q3d-right-length', 'KMK.ESA22.ie.y7z-right-length'],
        reason: 'Both find the missing leg or hypotenuse of a right triangle using the Pythagorean theorem. ' +
        'Constructing a figure using the theorem is separate.'
    },
    {
        targets: ['KMK.ESA22.ie.q3d-similar-measures', 'KMK.ESA22.ie.y7z-similar-measures'],
        reason: 'Both identify the same triangle similarity criterion and use corresponding sides or angles to find a measure. ' +
        'Constructing a similar triangle is separate.'
    }
];
