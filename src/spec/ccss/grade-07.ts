import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {
    defineImplementationPackage,
    defineOntologyPackage,
    toImplementationTodos,
    toOntologyTodo,
    toTargets
} from '../../lib/dataset-permutation-builder.ts';
import type {
    BeyondScopeEntry,
    CompetencyTarget,
    ImplementationTodo,
    OntologyTodo,
    TargetEquivalence
} from '../../types/ml-engine.ts';

// Ratios and Proportional Relationships (7.RP)

const fractionalUnitRateBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Division, Area.RatioEquivalence,
    Scope.FractionDividend, Scope.FractionDivisor,
    Ability.ProcedureExecution
]);

const classifyProportionalityBuilder = new DatasetPermutationBuilder()
    .addLabels([Area.ProportionIdentification, Ability.ConceptClassification])
    .applyLabelVariants([
        [Scope.TabularAlgebraicRepresentation],
        [Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem]
    ]);

const findProportionalityConstantBuilder = new DatasetPermutationBuilder()
    .addLabels([Area.DirectProportionalDependence, Ability.InformationExtraction])
    .applyLabelVariants([
        [Scope.TabularAlgebraicRepresentation],
        [Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem],
        [Scope.SymbolicAlgebraicRepresentation],
        [Scope.BarModel],
        [Scope.VerbalAlgebraicRepresentation]
    ]);

const writeProportionalEquationBuilder = new DatasetPermutationBuilder().addLabels([
    Area.DirectProportionalDependence, Area.ProportionExpression,
    Scope.SymbolicAlgebraicRepresentation, Ability.Formalization
]);

const explainProportionalGraphPointsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.DirectProportionalDependence, Area.OrderedCoordinatePair,
    Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem,
    Ability.Interpretation, Ability.TextualArticulation
]);

const multistepRatioBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ProportionalScaling, Area.RatioEquivalence,
    Scope.RationalNumbers, Scope.NumbersWithoutNegatives, Scope.MultiStep,
    Ability.TextualReception, Ability.ProcedureExecution
]);

const multistepPercentBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ProportionalScaling, Scope.RationalNumbers, Scope.NumbersWithoutNegatives,
        Scope.MultiStep, Ability.TextualReception, Ability.ProcedureExecution
    ])
    .applyLabelVariants([
        [Area.PercentageRateApplication],
        [Area.PercentageRateDetermination, Area.Subtraction],
        [Area.PercentageRateDetermination, Area.Subtraction, Area.AbsoluteNumberMagnitude]
    ]);

// The Number System (7.NS)

// 7.NS.A.1a — Opposite quantities in context
const describeCancellingQuantitiesBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Addition,
    Area.Zero,
    Area.InverseElement,
    Scope.RationalNumbers,
    Scope.NumbersWithNegatives,
    Ability.TextualArticulation
]);

// 7.NS.A.1b — Directed sums and additive inverses
const explainDirectedSumBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Addition,
    Area.AbsoluteNumberMagnitude,
    Scope.RationalNumbers,
    Scope.NumbersWithNegatives,
    Scope.Numberline,
    Ability.ProcedureUnderstanding
]);

const showAdditiveInversesBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Addition,
    Area.Zero,
    Area.InverseElement,
    Scope.RationalNumbers,
    Scope.NumbersWithNegatives,
    Ability.ProcedureUnderstanding
]);

const interpretContextualSumBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Addition,
    Scope.RationalNumbers,
    Scope.NumbersWithNegatives,
    Ability.ResultInterpretation,
    Ability.TextualArticulation
]);

// 7.NS.A.1c — Subtraction and distance
const subtractAsInverseAdditionBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Subtraction,
    Area.Addition,
    Area.InverseElement,
    Scope.RationalNumbers,
    Scope.NumbersWithNegatives,
    Ability.ProcedureUnderstanding
]);

const showDistanceRuleBuilder = new DatasetPermutationBuilder().addLabels([
    Area.DistanceCalculation,
    Area.AbsoluteNumberMagnitude,
    Area.Subtraction,
    Scope.RationalNumbers,
    Scope.NumbersWithNegatives,
    Scope.Numberline,
    Ability.ProcedureUnderstanding
]);

const applyDistanceRuleBuilder = new DatasetPermutationBuilder().addLabels([
    Area.DistanceCalculation,
    Area.AbsoluteNumberMagnitude,
    Area.Subtraction,
    Scope.RationalNumbers,
    Scope.NumbersWithNegatives,
    Scope.Numberline,
    Ability.ProcedureExecution,
    Ability.TextualReception
]);

// 7.NS.A.1d — Properties of addition and subtraction
const applyAdditivePropertiesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Scope.RationalNumbers,
        Scope.NumbersWithNegatives,
        Ability.ProcedureIdentification,
        Ability.ProcedureExecution,
        Area.Addition
    ])
    .applyLabelVariants([[], [Area.Subtraction, Area.InverseElement]])
    .applyLabelVariants([[Area.CommutativeLaw], [Area.AssociativeLaw]]);

// 7.NS.A.2a — Multiplication of signed numbers
const deriveProductSignsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.DistributiveLaw,
    Area.Multiplication,
    Area.Addition,
    Area.RulesOfSigns,
    Scope.RationalNumbers,
    Scope.NumbersWithNegatives,
    Ability.ProcedureDerivation
]);

const interpretContextualProductBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Multiplication,
    Scope.RationalNumbers,
    Scope.NumbersWithNegatives,
    Ability.ResultInterpretation,
    Ability.TextualArticulation
]);

// 7.NS.A.2b — Integer quotients and their signs
const characterizeIntegerQuotientsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Division,
        Area.NumberOperationResultTypes,
        Area.RationalNumberCharacterization,
        Scope.IntegerDividend,
        Scope.IntegerDivisor,
        Ability.Interpretation
    ])
    .applyLabelVariants([[Scope.NumbersWithoutNegatives], [Scope.NumbersWithNegatives]]);

const relocateQuotientSignBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Division,
    Area.RulesOfSigns,
    Area.FractionEquivalence,
    Scope.IntegerDividend,
    Scope.IntegerDivisor,
    Scope.NumbersWithNegatives,
    Ability.ProcedureUnderstanding
]);

const interpretContextualQuotientBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Division,
    Scope.RationalNumbers,
    Scope.NumbersWithNegatives,
    Ability.ResultInterpretation,
    Ability.TextualArticulation
]);

// 7.NS.A.2c — Properties of multiplication and division
const applyMultiplicativePropertiesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Scope.RationalNumbers,
        Scope.NumbersWithNegatives,
        Ability.ProcedureIdentification,
        Ability.ProcedureExecution,
        Area.Multiplication
    ])
    .applyLabelVariants([
        [Area.CommutativeLaw],
        [Area.AssociativeLaw],
        [Area.Addition, Area.DistributiveLaw],
        [Area.Division, Area.InverseElement],
        [Area.Division, Area.Addition, Area.DistributiveLaw]
    ]);

// 7.NS.A.2d — Decimal expansions of rational numbers
const convertWithLongDivisionBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.DecimalEquivalence,
        Area.DivisionStandardAlgorithm,
        Scope.RationalNumbers,
        Scope.Base10,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([[Scope.NumbersWithoutNegatives], [Scope.NumbersWithNegatives]]);

const characterizeDecimalBehaviorBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.RationalNumberCharacterization,
        Scope.RationalNumbers,
        Scope.Base10,
        Ability.ConceptClassification
    ])
    .applyLabelVariants([[Scope.NumbersWithoutNegatives], [Scope.NumbersWithNegatives]]);

// 7.NS.A.3 — Problems using rational arithmetic
const solveRationalProblemsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ArithmeticEvaluation,
        Scope.RationalNumbers,
        Scope.NumbersWithNegatives,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([
        [Area.Addition],
        [Area.Subtraction],
        [Area.Multiplication],
        [Area.Division],
        [Area.Division, Area.FractionNotation, Scope.FractionDividend, Scope.IntegerDivisor],
        [Area.Division, Area.FractionNotation, Scope.IntegerDividend, Scope.FractionDivisor],
        [Area.Division, Area.FractionNotation, Scope.FractionDividend, Scope.FractionDivisor]
    ])
    .applyLabelVariants([[], [Ability.TextualReception]]);

// Expressions and Equations (7.EE)

// 7.EE.A.1 — Equivalent linear expressions
const combineLinearExpressionsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicExpression,
        Scope.RationalNumbers,
        Area.CollectingLinearTerms,
        Ability.ProcedureExecution,
        Scope.ArabicNumerals
    ])
    .applyLabelVariants([[Area.Addition], [Area.Subtraction]]);

const distributeCommonFactorBuilder = new DatasetPermutationBuilder().addLabels([
    Area.AlgebraicExpression,
    Scope.RationalNumbers,
    Area.DistributingLinearCombinations,
    Ability.ProcedureExecution,
    Scope.ArabicNumerals
]);

// 7.EE.A.2 — Meaning of an equivalent form
const interpretEquivalentFormsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.AlgebraicExpression,
    Area.AlgebraicEquivalence,
    Ability.Interpretation,
    Ability.TextualReception,
    Scope.SymbolicAlgebraicRepresentation,
    Scope.VerbalAlgebraicRepresentation
]);

// 7.EE.B.3 — Strategies, representations, tools and estimation
const selectCalculationStrategyBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ArithmeticEvaluation,
        Scope.MultiStep,
        Ability.ProcedureIdentification,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([
        [Area.Addition, Area.CommutativeLaw],
        [Area.Addition, Area.AssociativeLaw],
        [Area.Multiplication, Area.CommutativeLaw],
        [Area.Multiplication, Area.AssociativeLaw],
        [Area.Multiplication, Area.Addition, Area.DistributiveLaw]
    ])
    .applyLabelVariants([[Scope.IntegerNumbers], [Scope.FractionNumbers], [Scope.DecimalNumbers]])
    .applyLabelVariants([[Scope.NumbersWithoutNegatives], [Scope.NumbersWithNegatives]])
    .applyLabelVariants([[], [Ability.TextualReception]]);

const chooseFormBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ArithmeticEvaluation,
        Scope.MultiStep,
        Scope.RationalNumbers,
        Ability.ProcedureIdentification,
        Ability.ProcedureExecution,
        Scope.ConversionRepresentation
    ])
    .applyLabelVariants([[Area.DecimalEquivalence], [Area.PercentageEquivalence]]);

const selectToolBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ArithmeticEvaluation,
        Scope.MultiStep,
        Scope.RationalNumbers,
        Ability.ProcedureExecution,
        Ability.ProcedureApplicability
    ])
    .applyLabelVariants([[Scope.Numberline], [Scope.NumericalCalculator]]);

const assessEstimateBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ArithmeticEvaluation,
    Scope.MultiStep,
    Area.NumericApproximation,
    Scope.RationalNumbers,
    Ability.PlausibilityEvaluation
]);

// 7.EE.B.4a — Two-step equations
const modelEquationBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Equation,
    Area.EquationSolving,
    Scope.RationalNumbers,
    Scope.ExpressionOnOneSide,
    Scope.SingleVariable,
    Scope.MultiStep,
    Area.AlgebraicModeling,
    Ability.TextualReception,
    Ability.Formalization,
    Ability.ProcedureExecution,
    Scope.ArabicNumerals
]);

const solveEquationBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Equation,
    Area.EquationSolving,
    Scope.RationalNumbers,
    Scope.ExpressionOnOneSide,
    Scope.SingleVariable,
    Scope.MultiStep,
    Ability.ProcedureExecution,
    Scope.ArabicNumerals
]);

const compareSolutionMethodsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Equation,
    Area.EquationSolving,
    Scope.RationalNumbers,
    Scope.ExpressionOnOneSide,
    Scope.SingleVariable,
    Scope.MultiStep,
    Area.ArithmeticEvaluation,
    Ability.ProcedureUnderstanding
]);

// 7.EE.B.4b — Two-step inequalities
const modelInequalityBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Inequality,
        Scope.RationalNumbers,
        Scope.ExpressionOnOneSide,
        Scope.SingleVariable,
        Scope.MultiStep,
        Area.AlgebraicModeling,
        Area.InequalitySolving,
        Ability.TextualReception,
        Ability.Formalization,
        Ability.ProcedureExecution,
        Scope.ArabicNumerals
    ])
    .applyLabelVariants([[Scope.Less], [Scope.Greater]]);

const graphInequalityBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Inequality,
        Scope.RationalNumbers,
        Scope.ExpressionOnOneSide,
        Scope.SingleVariable,
        Scope.MultiStep,
        Area.SolutionSet,
        Area.InequalitySolving,
        Ability.VisualArticulation,
        Scope.Numberline,
        Scope.GraphicalAlgebraicRepresentation
    ])
    .applyLabelVariants([[Scope.Less], [Scope.Greater]]);

const interpretInequalityBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Inequality,
        Scope.RationalNumbers,
        Scope.ExpressionOnOneSide,
        Scope.SingleVariable,
        Scope.MultiStep,
        Area.SolutionSet,
        Ability.ResultInterpretation,
        Ability.TextualReception
    ])
    .applyLabelVariants([[Scope.Less], [Scope.Greater]]);

// Geometry (7.G)

// 7.G.A.1 — Length, area and reproduction at scale.

const scaleDrawingLengthBuilder = new DatasetPermutationBuilder().addLabels([
    Area.SimilarityRelation,
    Area.ProportionalScaling,
    Area.LengthCalculation,
    Ability.ProcedureExecution
]);

const scaleDrawingAreaBuilder = new DatasetPermutationBuilder().addLabels([
    Area.SimilarityRelation,
    Area.ProportionalScaling,
    Area.AreaCalculation,
    Ability.ProcedureExecution
]);

const scaleDrawingReproductionBuilder = new DatasetPermutationBuilder().addLabels([
    Area.SimilarityRelation,
    Area.ProportionalScaling,
    Area.ShapeResizingConservation,
    Ability.VisualArticulation
]);

// 7.G.A.2 — Draw from conditions and decide which triangles they determine.

const constrainedFigureVariants = [
    {figure: [Area.Triangle, Area.LinearShapeDrawing, Scope.ProvidedMeasurement], instrument: Scope.Protractor},
    {figure: [Area.Polygon, Area.LinearShapeDrawing, Area.ParallelismRelation], instrument: Scope.Protractor},
    {figure: [Area.Circle, Area.CircularShapeDrawing, Scope.ProvidedMeasurement], instrument: Scope.Compass}
].flatMap(({figure, instrument}) => [
    figure,
    [...figure, Scope.DigitalGeometryTool],
    [...figure, Scope.PhysicalRuler, instrument]
]);

const constrainedFigureDrawingBuilder = new DatasetPermutationBuilder()
    .addLabels([Ability.VisualArticulation])
    .applyLabelVariants(constrainedFigureVariants);

const triangleSolutionClassificationBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Triangle,
        Area.CongruenceRelation,
        Area.SolutionSet,
        Scope.ProvidedMeasurement,
        Ability.ConceptClassification
    ])
    .applyLabelVariants([
        [Area.TriangleInequality, Area.SSSTriangleCongruence],
        [Area.TriangleAngleSum],
        [Area.SASTriangleCongruence],
        [Area.ASATriangleCongruence],
        [Area.TriangleAngleSum, Area.ASATriangleCongruence],
        [Area.IntersectionRelation]
    ]);

// 7.G.A.3 — Plane sections of right rectangular prisms and pyramids.

const planeSectionBuilder = new DatasetPermutationBuilder()
    .addLabels([Area.Plane, Area.IntersectionRelation, Ability.SpatialInterpretation])
    .applyLabelVariants([[Area.RectangularPrism], [Area.Pyramid, Area.Rectangle]]);

// 7.G.B.4 — Recall, apply and connect the circle formulas.

const circleAreaFormulaRecallBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Circle,
    Area.Pi,
    Area.Equation,
    Area.AreaCalculation,
    Ability.Formalization
]);

const circleAreaCalculationBuilder = new DatasetPermutationBuilder()
    .addLabels([Area.Circle, Area.Pi, Area.Equation, Area.AreaCalculation])
    .applyLabelVariants([[Ability.ProcedureExecution], [Ability.ProcedureInversion]]);

const circleCircumferenceFormulaRecallBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Circle,
    Area.Pi,
    Area.Equation,
    Area.CircumferenceCalculation,
    Ability.Formalization
]);

const circleCircumferenceCalculationBuilder = new DatasetPermutationBuilder()
    .addLabels([Area.Circle, Area.Pi, Area.Equation, Area.CircumferenceCalculation])
    .applyLabelVariants([[Ability.ProcedureExecution], [Ability.ProcedureInversion]]);

const circleAreaCircumferenceDerivationBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Circle,
    Area.Pi,
    Area.Equation,
    Area.CircumferenceCalculation,
    Area.AreaCalculation,
    Ability.ProcedureDerivation
]);

// 7.G.B.5 — Angle relations and multistep equations.

const unknownAngleEquationBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.AngleCalculation,
        Area.Equation,
        Area.EquationSolving,
        Area.UnknownVariable,
        Scope.MultiStep,
        Scope.DegreeScale,
        Ability.Formalization,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([
        [Area.SupplementaryAngles],
        [Area.ComplementaryAngles],
        [Area.VerticalAngles],
        [Area.AdjacentAngles]
    ]);

// 7.G.B.6 — Plane area, prism volume and exterior surface area.

const quadrilateralPieceAreaBuilder = new DatasetPermutationBuilder().addLabels([
    Area.AreaCalculation,
    Area.ShapeDecomposition,
    Area.Addition,
    Area.Quadrilateral,
    Ability.VisualDecomposition,
    Ability.ProcedureExecution
]);

const compositePolygonalAreaBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.AreaCalculation,
        Area.ShapeDecomposition,
        Area.Addition,
        Ability.VisualDecomposition,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([
        [Area.Triangle],
        [Area.Triangle, Ability.TextualReception],
        [Area.Quadrilateral, Ability.TextualReception],
        [Area.Pentagon],
        [Area.Pentagon, Ability.TextualReception]
    ]);

const prismVolumeBuilder = new DatasetPermutationBuilder()
    .addLabels([Area.VolumeCalculation, Ability.ProcedureExecution])
    .applyLabelVariants([
        [Area.Prism, Area.AreaCalculation, Area.Triangle],
        [Area.Prism, Area.AreaCalculation, Area.Trapezoid],
        [Area.Cube, Area.ShapeDecomposition, Area.Addition, Ability.VisualDecomposition],
        [Area.Prism, Area.ShapeDecomposition, Area.Addition, Ability.VisualDecomposition]
    ])
    .applyLabelVariants([[], [Ability.TextualReception]]);

const exteriorSurfaceAreaBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.SurfaceAreaCalculation,
        Area.ShapeDecomposition,
        Area.Addition,
        Ability.VisualDecomposition,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([
        [Area.Prism, Area.AreaCalculation, Area.Triangle],
        [Area.Prism, Area.AreaCalculation, Area.Trapezoid],
        [Area.Cube],
        [Area.Prism]
    ])
    .applyLabelVariants([[], [Ability.TextualReception]]);

// Statistics and Probability (7.SP)

// 7.SP.A.1 — Representativeness and random sampling.

const samplePopulationInferenceBuilder = new DatasetPermutationBuilder().addLabels([
    Area.StatisticalSample,
    Area.StatisticalPopulation,
    Ability.Interpretation
]);

const sampleRepresentativenessBuilder = new DatasetPermutationBuilder().addLabels([
    Area.SamplingDesign,
    Area.SamplingBias,
    Area.StatisticalPopulation,
    Ability.ProcedureApplicability
]);

const randomSamplingExplanationBuilder = new DatasetPermutationBuilder().addLabels([
    Area.StatisticalPopulation,
    Area.SimpleRandomSampling,
    Ability.ProcedureUnderstanding
]);

// 7.SP.A.2 — Inference from a random sample and variability across samples.

const populationCharacteristicInferenceBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ParameterEstimation,
    Area.SimpleRandomSampling,
    Ability.InductiveReasoning
]);

const repeatedSampleEstimatesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.SampleStatistic,
        Area.StatisticalVariability,
        Ability.ProcedureExecution,
        Ability.ResultInterpretation
    ])
    .applyLabelVariants([
        [Area.SimpleRandomSampling],
        [Area.SamplingSimulation, Scope.SimulationEvidence]
    ]);

// 7.SP.B.3–4 — Compare distributions and infer differences between populations.

const centerAndSpreadPairs = [
    [Area.ArithmeticMean, Area.MeanAbsoluteDeviation],
    [Area.Median, Area.InterquartileRange]
];

const distributionOverlapBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Difference,
        Area.Division,
        Scope.LinePlot,
        Ability.ProcedureExecution,
        Ability.ResultInterpretation
    ])
    .applyLabelVariants(centerAndSpreadPairs);

const populationDifferenceInferenceBuilder = new DatasetPermutationBuilder()
    .addLabels([Area.StatisticalPopulation, Area.SimpleRandomSampling, Ability.InductiveReasoning])
    .applyLabelVariants(centerAndSpreadPairs);

// 7.SP.C.5 — Interpret and order chances for named events.

const eventLikelihoodInterpretationBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ProbabilityModel,
    Scope.ProbabilityRepresentation,
    Ability.Interpretation
]);

const eventLikelihoodOrderingBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ProbabilityModel,
    Area.NumericOrder,
    Scope.ProbabilityRepresentation,
    Ability.Interpretation
]);

// 7.SP.C.6 — Estimate chance from trials and predict frequency from chance.

const eventProbabilityEstimationBuilder = new DatasetPermutationBuilder()
    .addLabels([Area.RandomExperiment, Area.RelativeFrequency, Ability.ProcedureExecution])
    .applyLabelVariants([
        [Area.ParameterEstimation, Scope.ObservedDataEvidence],
        [Area.SamplingSimulation, Area.MonteCarloEstimation, Scope.SimulationEvidence]
    ]);

const relativeFrequencyPredictionBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ProbabilityModel,
    Area.RelativeFrequency,
    Ability.ResultInterpretation
]);

// 7.SP.C.7a–b — Construct and use models, then check them against observations.

const uniformProbabilityModelBuilder = new DatasetPermutationBuilder().addLabels([
    Area.DiscreteUniformDistribution,
    Area.SampleSpace,
    Ability.ProcedureExecution
]);

const uniformEventProbabilityBuilder = new DatasetPermutationBuilder().addLabels([
    Area.DiscreteUniformDistribution,
    Area.ClassicalProbability,
    Ability.ProcedureExecution
]);

const empiricalProbabilityModelBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RelativeFrequency,
    Area.ProbabilityModel,
    Ability.ProcedureExecution
]);

const probabilityModelAgreementBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ProbabilityModel,
    Area.RelativeFrequency,
    Ability.HypothesisValidation
]);

const probabilityModelDiscrepancyBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ProbabilityModel,
    Area.RelativeFrequency,
    Ability.AbductiveReasoning
]);

const fractionalQuantityUnitRatesPackage = defineImplementationPackage({
    id: 'fractional-quantity-unit-rates',
    description: 'Generate two fractional measurements and their equivalent per-one ratio for unit-rate calculations.',
    generators: [{module: 'unit-rate-relations', strategy: 'expand'}],
    views: [{module: 'fractional-unit-rate-computation', strategy: 'new'}]
});

const proportionalRelationshipClassificationPackage = defineImplementationPackage({
    id: 'proportional-relationship-classification',
    description: 'Generate tables and graphs for constant ratios, nonzero intercepts and nonlinear relationships through the origin.',
    generators: [
        {module: 'algebra-covariation', strategy: 'expand'},
        {module: 'proportionality-candidates', strategy: 'new'}
    ],
    views: [{module: 'proportional-relationship-classification', strategy: 'new'}]
});

const proportionalQuantityRepresentationsPackage = defineImplementationPackage({
    id: 'proportional-quantity-representations',
    description: 'Connect an exact proportional law to its unit rate, equation and graph, including the origin and the unit-rate point.',
    generators: [{module: 'algebra-covariation', strategy: 'expand'}],
    views: [
        {module: 'proportionality-constant-identification', strategy: 'new'},
        {module: 'algebra-dependent-equation-model', strategy: 'expand'},
        {module: 'algebra-covariation-interpretation', strategy: 'expand'}
    ]
});

const multistepRatioProblemsPackage = defineImplementationPackage({
    id: 'multistep-ratio-problems',
    description: 'Link two batches through a shared ratio so that a quantity recovered in the first step is needed in the second.',
    generators: [{module: 'multistep-ratio-relations', strategy: 'new'}],
    views: [{module: 'multistep-ratio-problem', strategy: 'new'}]
});

const multistepPercentProblemsPackage = defineImplementationPackage({
    id: 'multistep-percent-problems',
    description: 'Track the reference amount at each step of rate applications, percent change and absolute percent error.',
    generators: [{module: 'multistep-percent-relations', strategy: 'new'}],
    views: [{module: 'multistep-percent-problem', strategy: 'new'}]
});

const rationalAdditiveRelationsPackage = defineImplementationPackage({
    id: 'rational-additive-relations',
    description: 'Generate opposite pairs and signed number-line moves for zero sums, directed addition and subtraction by an opposite.',
    generators: [
        {module: 'rational-opposite-relations', strategy: 'expand'},
        {module: 'rational-line-relations', strategy: 'new'}
    ],
    views: [
        {module: 'opposite-quantity-story', strategy: 'new'},
        {module: 'rational-directed-sum-explanation', strategy: 'new'},
        {module: 'rational-inverse-demonstration', strategy: 'new'},
        {module: 'subtraction-as-inverse-explanation', strategy: 'new'}
    ]
});

const rationalOperationContextInterpretationPackage = defineImplementationPackage({
    id: 'rational-operation-context-interpretation',
    description: 'Supply signed operands with compatible units and a sum, product or quotient whose meaning the learner explains.',
    generators: [{module: 'rational-operation-contexts', strategy: 'new'}],
    views: [{module: 'rational-operation-context-interpretation', strategy: 'new'}]
});

const rationalLineDistancePackage = defineImplementationPackage({
    id: 'rational-line-distance',
    description: 'Use two rational positions on a signed scale to explain absolute difference and calculate a contextual distance.',
    generators: [{module: 'rational-line-relations', strategy: 'new'}],
    views: [
        {module: 'rational-distance-rule-explanation', strategy: 'new'},
        {module: 'rational-distance-context-problem', strategy: 'new'}
    ]
});

const rationalOperationPropertyStrategiesPackage = defineImplementationPackage({
    id: 'rational-operation-property-strategies',
    description: 'Record exact rational rewrites so learners can choose and apply a law and carry its result into a later step.',
    generators: [{module: 'rational-property-relations', strategy: 'new'}],
    views: [
        {module: 'rational-property-strategy', strategy: 'new'},
        {module: 'rational-multistep-strategy-story', strategy: 'new'}
    ]
});

const signedProductDerivationPackage = defineImplementationPackage({
    id: 'signed-product-derivation',
    description: 'Use distributivity and additive inverses to derive the signs of products with negative rational factors.',
    generators: [{module: 'signed-distributive-products', strategy: 'new'}],
    views: [{module: 'signed-product-rule-derivation', strategy: 'new'}]
});

const integerQuotientStructurePackage = defineImplementationPackage({
    id: 'integer-quotient-structure',
    description: 'Use integer ratios to explain the nonzero-divisor condition and the effect of moving a minus sign across the quotient.',
    generators: [{module: 'integer-quotient-relations', strategy: 'new'}],
    views: [
        {module: 'integer-quotient-domain-explanation', strategy: 'new'},
        {module: 'quotient-sign-explanation', strategy: 'new'}
    ]
});

const rationalDecimalExpansionsPackage = defineImplementationPackage({
    id: 'rational-decimal-expansions',
    description: 'Trace quotient digits to the first zero or repeated remainder to distinguish terminating and recurring expansions.',
    generators: [{module: 'rational-decimal-expansions', strategy: 'new'}],
    views: [
        {module: 'operations-decimal-standard-division', strategy: 'expand'},
        {module: 'rational-decimal-classification', strategy: 'new'}
    ]
});

const rationalProblemCalculationsPackage = defineImplementationPackage({
    id: 'rational-problem-calculations',
    description: 'Support exact rational calculations, equivalent forms, strategic tool use and estimates for checking an answer.',
    generators: [{module: 'rational-problem-calculations', strategy: 'new'}],
    views: [
        {module: 'rational-mathematical-problem', strategy: 'new'},
        {module: 'rational-context-problem', strategy: 'new'},
        {module: 'rational-form-choice', strategy: 'new'},
        {module: 'rational-tool-choice', strategy: 'new'},
        {module: 'operations-answer-reasonableness', strategy: 'expand'}
    ]
});

const rationalLinearExpressionRewritesPackage = defineImplementationPackage({
    id: 'rational-linear-expression-rewrites',
    description: 'Collect, factor and distribute rational coefficients, and explain what equivalent expressions reveal in context.',
    generators: [{module: 'algebra-expression-equivalence', strategy: 'expand'}],
    views: [
        {module: 'algebra-equivalent-expression-generate', strategy: 'expand'},
        {module: 'algebra-equivalent-form-interpretation', strategy: 'new'}
    ]
});

const twoStepRationalEquationsPackage = defineImplementationPackage({
    id: 'two-step-rational-equations',
    description: 'Use rational two-step equations for contextual modeling, symbolic solving and comparison with arithmetic solutions.',
    generators: [{module: 'algebra-equations', strategy: 'expand'}],
    views: [
        {module: 'algebra-equation-model-solve', strategy: 'expand'},
        {module: 'algebra-two-step-equation-solve', strategy: 'new'},
        {module: 'algebra-arithmetic-method-comparison', strategy: 'new'}
    ]
});

const twoStepRationalInequalitiesPackage = defineImplementationPackage({
    id: 'two-step-rational-inequalities',
    description: 'Model and solve rational inequalities, graph their solution sets and interpret the permissible values in context.',
    generators: [{module: 'algebra-inequalities', strategy: 'expand'}],
    views: [
        {module: 'algebra-inequality-model-solve', strategy: 'new'},
        {module: 'algebra-inequality-numberline', strategy: 'expand'},
        {module: 'algebra-inequality-context-interpretation', strategy: 'new'}
    ]
});

const geometricScaleDrawingsPackage = defineImplementationPackage({
    id: 'geometric-scale-drawings',
    description: 'Relate lengths and areas to a drawing scale and reproduce a similar figure at a different scale.',
    generators: [{module: 'scale-drawing-figures', strategy: 'new'}],
    views: [
        {module: 'scale-drawing-calculation', strategy: 'new'},
        {module: 'scale-drawing-reproduction', strategy: 'new'}
    ]
});

const constrainedFigureConstructionPackage = defineImplementationPackage({
    id: 'constrained-figure-construction',
    description: 'Generate figures from given constraints and distinguish triangle realizations up to congruence.',
    generators: [{module: 'constrained-figure-geometry', strategy: 'new'}],
    views: [
        {module: 'shape-draw-linear-shape', strategy: 'expand'},
        {module: 'shape-draw-circular-shape', strategy: 'expand'},
        {module: 'triangle-determination-classification', strategy: 'new'}
    ]
});

const solidPlaneSectionsPackage = defineImplementationPackage({
    id: 'solid-plane-sections',
    description: 'Intersect a right rectangular prism or pyramid with a plane so learners can describe the resulting polygon.',
    generators: [{module: 'solid-plane-sections', strategy: 'new'}],
    views: [{module: 'solid-section-description', strategy: 'new'}]
});

const circleMeasureFormulasPackage = defineImplementationPackage({
    id: 'circle-measure-formulas',
    description: 'Relate radius, diameter, circumference and area for formula recall, direct and inverse calculation, and derivation.',
    generators: [{module: 'circle-measure-relations', strategy: 'new'}],
    views: [
        {module: 'circle-formula-recall', strategy: 'new'},
        {module: 'circle-measure-calculation', strategy: 'new'},
        {module: 'circle-measure-inversion', strategy: 'new'},
        {module: 'circle-area-circumference-derivation', strategy: 'new'}
    ]
});

const angleRelationEquationsPackage = defineImplementationPackage({
    id: 'angle-relation-equations',
    description: 'Combine marked angle relations and algebraic expressions in a figure so a learner can write and solve an equation.',
    generators: [{module: 'angle-equation-configurations', strategy: 'new'}],
    views: [{module: 'angle-relation-equation-solve', strategy: 'new'}]
});

const compositePolygonMeasurementPackage = defineImplementationPackage({
    id: 'composite-polygon-measurement',
    description: 'Supply measured polygonal regions whose area can be partitioned into identified pieces and added in square units.',
    generators: [
        {module: 'polygon-area-dissection', strategy: 'expand'},
        {module: 'area-decomposition', strategy: 'reuse'},
        {module: 'composite-polygon-measures', strategy: 'new'}
    ],
    views: [
        {module: 'polygon-area-decomposition', strategy: 'expand'},
        {module: 'polygon-area-decomposition-story', strategy: 'expand'}
    ]
});

const compositePrismVolumesPackage = defineImplementationPackage({
    id: 'composite-prism-volumes',
    description: 'Use base area and perpendicular height for a single right prism or sum disjoint component volumes for an assembly.',
    generators: [
        {module: 'right-prism-measures', strategy: 'new'},
        {module: 'volume-composite-prisms', strategy: 'expand'},
        {module: 'joined-prism-measures', strategy: 'new'}
    ],
    views: [
        {module: 'volume-formula-execution', strategy: 'expand'},
        {module: 'volume-formula-story', strategy: 'expand'},
        {module: 'volume-composite-execution', strategy: 'expand'},
        {module: 'volume-composite-story', strategy: 'expand'}
    ]
});

const compositeSolidBoundariesPackage = defineImplementationPackage({
    id: 'composite-solid-boundaries',
    description: 'Calculate exterior area from prism faces, accounting for faces or face portions hidden at joins.',
    generators: [
        {module: 'polyhedral-nets', strategy: 'expand'},
        {module: 'right-prism-measures', strategy: 'new'},
        {module: 'joined-prism-measures', strategy: 'new'}
    ],
    views: [
        {module: 'composite-surface-area', strategy: 'new'},
        {module: 'composite-surface-area-story', strategy: 'new'}
    ]
});

const populationSamplingPackage = defineImplementationPackage({
    id: 'population-sampling',
    description: 'Model a population, its sampling frame and selection rule for evaluating representativeness and comparing estimates.',
    generators: [{module: 'population-samples', strategy: 'new'}],
    views: [
        {module: 'sample-population-explanation', strategy: 'new'},
        {module: 'sample-representativeness', strategy: 'new'},
        {module: 'random-sampling-explanation', strategy: 'new'},
        {module: 'sample-population-inference', strategy: 'new'},
        {module: 'repeated-sample-estimates', strategy: 'new'}
    ]
});

const twoSampleComparisonsPackage = defineImplementationPackage({
    id: 'two-sample-comparisons',
    description: 'Compare aligned distributions in spread units and infer population differences from two documented random samples.',
    generators: [{module: 'comparative-samples', strategy: 'new'}],
    views: [
        {module: 'distribution-overlap', strategy: 'new'},
        {module: 'comparative-population-inference', strategy: 'new'}
    ]
});

const finiteChanceProcessesPackage = defineImplementationPackage({
    id: 'finite-chance-processes',
    description: 'Record model probabilities and observed or simulated outcomes for likelihood, frequency estimates and model comparisons.',
    generators: [{module: 'chance-process', strategy: 'new'}],
    views: [
        {module: 'event-likelihood-interpretation', strategy: 'new'},
        {module: 'event-likelihood-order', strategy: 'new'},
        {module: 'frequency-probability-estimate', strategy: 'new'},
        {module: 'probability-frequency-prediction', strategy: 'new'},
        {module: 'uniform-model-construction', strategy: 'new'},
        {module: 'uniform-event-probability', strategy: 'new'},
        {module: 'empirical-model-construction', strategy: 'new'},
        {module: 'probability-model-agreement', strategy: 'new'},
        {module: 'probability-model-discrepancy', strategy: 'new'}
    ]
});

export const spec: CompetencyTarget[] = [
    ...toTargets(
        '7.G.B.6-add-quadrilateral-piece-areas',
        quadrilateralPieceAreaBuilder,
        'Decompose a dimensioned region into quadrilateral pieces, calculate their areas and add them in square units.'
    )
];

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos(
        '7.RP.A.1-fractional-unit-rate',
        fractionalUnitRateBuilder,
        fractionalQuantityUnitRatesPackage,
        'Divide two fractional measurements and express the equivalent rate per one unit of the second quantity.'
    ),
    ...toImplementationTodos(
        '7.RP.A.2a-classify-proportionality',
        classifyProportionalityBuilder,
        proportionalRelationshipClassificationPackage,
        'Decide from a table or graph whether the quantities have one constant ratio, including cases with a nonzero intercept or a curve through the origin.'
    ),
    ...toImplementationTodos(
        '7.RP.A.2b-find-proportionality-constant',
        findProportionalityConstantBuilder,
        proportionalQuantityRepresentationsPackage,
        'Identify the output per unit of input from a table, graph, equation, strip diagram or verbal description.'
    ),
    ...toImplementationTodos(
        '7.RP.A.2c-write-proportional-equation',
        writeProportionalEquationBuilder,
        proportionalQuantityRepresentationsPackage,
        'Write the general equation relating the two quantities and identify the meaning of its variables.'
    ),
    ...toImplementationTodos(
        '7.RP.A.2d-explain-proportional-graph-points',
        explainProportionalGraphPointsBuilder,
        proportionalQuantityRepresentationsPackage,
        'Explain what the origin, the unit-rate point and an ordinary point on a proportional graph mean in the situation.'
    ),
    ...toImplementationTodos(
        '7.RP.A.3-multistep-ratio',
        multistepRatioBuilder,
        multistepRatioProblemsPackage,
        'Recover the ratio and quantities from the story, find an intermediate amount, and use it to scale a second quantity.'
    ),
    ...toImplementationTodos(
        '7.RP.A.3-multistep-percent',
        multistepPercentBuilder,
        multistepPercentProblemsPackage,
        'Identify the reference amounts in a story and use linked calculations to apply a rate or determine percent change or absolute percent error.'
    ),
    ...toImplementationTodos(
        '7.NS.A.1a-describe-cancelling-quantities',
        describeCancellingQuantitiesBuilder,
        rationalAdditiveRelationsPackage,
        'Describe a situation in which equal quantities with opposite signs have the same unit and combine to zero.'
    ),
    ...toImplementationTodos(
        '7.NS.A.1b-explain-directed-sum',
        explainDirectedSumBuilder,
        rationalAdditiveRelationsPackage,
        'Use a scaled number line to explain how the magnitude and sign of an addend determine the distance and direction from the starting value to the sum.'
    ),
    ...toImplementationTodos(
        '7.NS.A.1b-show-additive-inverses',
        showAdditiveInversesBuilder,
        rationalAdditiveRelationsPackage,
        'Show how a nonzero rational number and its opposite cancel, and use the example to explain why a + (−a) = 0.'
    ),
    ...toImplementationTodos(
        '7.NS.A.1b-interpret-contextual-sum',
        interpretContextualSumBuilder,
        rationalOperationContextInterpretationPackage,
        'Describe a situation represented by the signed rational sum and explain what the result measures.'
    ),
    ...toImplementationTodos(
        '7.NS.A.1c-subtract-as-inverse-addition',
        subtractAsInverseAdditionBuilder,
        rationalAdditiveRelationsPackage,
        'Rewrite p − q as p + (−q) and explain why the two moves from p have the same endpoint.'
    ),
    ...toImplementationTodos(
        '7.NS.A.1c-show-distance-rule',
        showDistanceRuleBuilder,
        rationalLineDistancePackage,
        'Use two marked rational values to explain why their distance is the absolute difference and stays the same when the points are reversed.'
    ),
    ...toImplementationTodos(
        '7.NS.A.1c-apply-distance-rule',
        applyDistanceRuleBuilder,
        rationalLineDistancePackage,
        'Locate the two signed quantities described in the situation and use their absolute difference to find the distance between them in the given unit.'
    ),
    ...toImplementationTodos(
        '7.NS.A.1d-apply-additive-properties',
        applyAdditivePropertiesBuilder,
        rationalOperationPropertyStrategiesPackage,
        'Choose a property of addition, show the equivalent rearrangement or regrouping, and evaluate the signed rational expression. Rewrite subtraction as addition of the opposite when needed.'
    ),
    ...toImplementationTodos(
        '7.NS.A.2a-derive-product-signs',
        deriveProductSignsBuilder,
        signedProductDerivationPackage,
        'Distribute a product over a zero-sum pair to derive a sign rule for rational multiplication, including why the product of two negative factors is positive.'
    ),
    ...toImplementationTodos(
        '7.NS.A.2a-interpret-contextual-product',
        interpretContextualProductBuilder,
        rationalOperationContextInterpretationPackage,
        'Describe a situation that gives both signed rational factors a meaning and interpret the product in its resulting unit.'
    ),
    ...toImplementationTodos(
        '7.NS.A.2b-characterize-integer-quotients',
        characterizeIntegerQuotientsBuilder,
        integerQuotientStructurePackage,
        'Distinguish integer quotients with a zero divisor from defined quotients and explain why each defined quotient is rational, even when it is not an integer.'
    ),
    ...toImplementationTodos(
        '7.NS.A.2b-relocate-quotient-sign',
        relocateQuotientSignBuilder,
        integerQuotientStructurePackage,
        'Use integer operands with a nonzero divisor to explain why negating the quotient, the dividend or the divisor gives the same value.'
    ),
    ...toImplementationTodos(
        '7.NS.A.2b-interpret-contextual-quotient',
        interpretContextualQuotientBuilder,
        rationalOperationContextInterpretationPackage,
        'Describe a rate or sharing situation for a signed rational quotient and explain the meaning and unit of the result.'
    ),
    ...toImplementationTodos(
        '7.NS.A.2c-apply-multiplicative-properties',
        applyMultiplicativePropertiesBuilder,
        rationalOperationPropertyStrategiesPackage,
        'Choose a valid property to simplify a signed rational product or quotient, show the equivalent step and calculate the result. For division, justify multiplying by the reciprocal.'
    ),
    ...toImplementationTodos(
        '7.NS.A.2d-convert-with-long-division',
        convertWithLongDivisionBuilder,
        rationalDecimalExpansionsPackage,
        'Use long division to write the fraction as an exact decimal. Track remainders to identify termination or a repeating block and restore the sign for a negative input.'
    ),
    ...toImplementationTodos(
        '7.NS.A.2d-characterize-decimal-behavior',
        characterizeDecimalBehaviorBuilder,
        rationalDecimalExpansionsPackage,
        'Classify a rational decimal expansion as terminating or eventually repeating and justify the classification from the sequence of remainders.'
    ),
    ...toImplementationTodos(
        '7.NS.A.3-solve-rational-problems',
        solveRationalProblemsBuilder,
        rationalProblemCalculationsPackage,
        'Solve a problem involving signed rational arithmetic. In a complex fraction, identify the dividend and divisor from the main bar. In a word problem, recover a necessary quantity or relationship from the narrative.'
    ),
    ...toImplementationTodos(
        '7.EE.A.1-combine-linear-expressions',
        combineLinearExpressionsBuilder,
        rationalLinearExpressionRewritesPackage,
        'Combine like terms in a sum or difference of linear expressions with rational coefficients, accounting for the sign of the whole subtrahend in a difference.'
    ),
    ...toImplementationTodos(
        '7.EE.A.1-distribute-common-factor',
        distributeCommonFactorBuilder,
        rationalLinearExpressionRewritesPackage,
        'Rewrite a linear expression with rational coefficients by distributing a common scalar across a sum or factoring it out. Show how the coefficients change.'
    ),
    ...toImplementationTodos(
        '7.EE.A.2-interpret-equivalent-forms',
        interpretEquivalentFormsBuilder,
        rationalLinearExpressionRewritesPackage,
        'Use the situation to explain what a coefficient or term in an equivalent form of the expression reveals about the quantities.'
    ),
    ...toImplementationTodos(
        '7.EE.B.3-select-calculation-strategy',
        selectCalculationStrategyBuilder,
        rationalOperationPropertyStrategiesPackage,
        'Choose an operation property, show the equivalent rewrite, and use the simplified result in a later step. Recover a necessary premise from the narrative in a word problem.'
    ),
    ...toImplementationTodos(
        '7.EE.B.3-choose-form',
        chooseFormBuilder,
        rationalProblemCalculationsPackage,
        'Choose an exact equivalent fraction, decimal or percentage, explain why the new form is useful, and use it in the next calculation.'
    ),
    ...toImplementationTodos(
        '7.EE.B.3-select-tool',
        selectToolBuilder,
        rationalProblemCalculationsPackage,
        'Choose a suitable tool, explain the choice, and demonstrate its use with a scaled number-line diagram or calculator inputs and an interpretation of the output.'
    ),
    ...toImplementationTodos(
        '7.EE.B.3-assess-estimate',
        assessEstimateBuilder,
        rationalProblemCalculationsPackage,
        'Use benchmarks, compatible numbers or rounding to estimate a multistep rational result and explain whether the proposed answer is reasonable.'
    ),
    ...toImplementationTodos(
        '7.EE.B.4a-model-equation',
        modelEquationBuilder,
        twoStepRationalEquationsPackage,
        'Define the unknown from a word problem, write a two-step equation of the form px + q = r or p(x + q) = r, and solve it in context.'
    ),
    ...toImplementationTodos(
        '7.EE.B.4a-solve-equation',
        solveEquationBuilder,
        twoStepRationalEquationsPackage,
        'Solve a supplied equation of the form px + q = r or p(x + q) = r using inverse operations, then check the result in the original equation.'
    ),
    ...toImplementationTodos(
        '7.EE.B.4a-compare-solution-methods',
        compareSolutionMethodsBuilder,
        twoStepRationalEquationsPackage,
        'Compare the order of operations in an algebraic solution with the arithmetic steps that undo the same relationship, and explain how the steps correspond.'
    ),
    ...toImplementationTodos(
        '7.EE.B.4b-model-inequality',
        modelInequalityBuilder,
        twoStepRationalInequalitiesPackage,
        'Use the situation to write and solve a two-step strict inequality. Explain the resulting bound in context and reverse the inequality when dividing by a negative coefficient.'
    ),
    ...toImplementationTodos(
        '7.EE.B.4b-graph-inequality',
        graphInequalityBuilder,
        twoStepRationalInequalitiesPackage,
        'Solve the two-step inequality and graph its solutions. Use an open endpoint and the correct ray for a continuous variable, or mark the allowed values for a count.'
    ),
    ...toImplementationTodos(
        '7.EE.B.4b-interpret-inequality',
        interpretInequalityBuilder,
        twoStepRationalInequalitiesPackage,
        'Use the supplied inequality and its solved bound to describe the feasible values in context, with units and any whole-number restriction.'
    ),
    ...toImplementationTodos(
        '7.G.A.1-actual-length-from-scale-drawing',
        scaleDrawingLengthBuilder,
        geometricScaleDrawingsPackage,
        'Use the drawing length and the scale key to find the corresponding actual length with units.'
    ),
    ...toImplementationTodos(
        '7.G.A.1-actual-area-from-scale-drawing',
        scaleDrawingAreaBuilder,
        geometricScaleDrawingsPackage,
        'Find the actual area using the square of the linear scale factor or the scaled dimensions, and report square units.'
    ),
    ...toImplementationTodos(
        '7.G.A.1-reproduce-scale-drawing',
        scaleDrawingReproductionBuilder,
        geometricScaleDrawingsPackage,
        'Draw the same figure at a different scale, preserving corresponding angles and scaling every length consistently.'
    ),
    ...toImplementationTodos(
        '7.G.A.2-draw-constrained-figures',
        constrainedFigureDrawingBuilder,
        constrainedFigureConstructionPackage,
        'Draw and label a figure that satisfies the stated measurements or parallelism conditions using the specified construction method.'
    ),
    ...toImplementationTodos(
        '7.G.A.2-classify-triangle-solutions',
        triangleSolutionClassificationBuilder,
        constrainedFigureConstructionPackage,
        'Use the positions of three given sides or angles to determine how many noncongruent triangles fit and justify the classification.'
    ),
    ...toImplementationTodos(
        '7.G.A.3-describe-plane-sections',
        planeSectionBuilder,
        solidPlaneSectionsPackage,
        'Describe the figure formed by a plane cutting a right rectangular prism or a right rectangular pyramid and trace its boundary on the solid.'
    ),
    ...toImplementationTodos(
        '7.G.B.4-write-circle-area-formula',
        circleAreaFormulaRecallBuilder,
        circleMeasureFormulasPackage,
        'Write the equation for the area of a circle from memory and identify the meaning of its symbols.'
    ),
    ...toImplementationTodos(
        '7.G.B.4-use-circle-area-formula',
        circleAreaCalculationBuilder,
        circleMeasureFormulasPackage,
        'Use the area equation to calculate a circle’s area from its dimensions or recover a missing dimension from its area.'
    ),
    ...toImplementationTodos(
        '7.G.B.4-write-circle-circumference-formula',
        circleCircumferenceFormulaRecallBuilder,
        circleMeasureFormulasPackage,
        'Write an equation for a circle’s circumference from memory, identifying its radius or diameter.'
    ),
    ...toImplementationTodos(
        '7.G.B.4-use-circle-circumference-formula',
        circleCircumferenceCalculationBuilder,
        circleMeasureFormulasPackage,
        'Use the circumference equation to find the distance around a circle or recover its radius or diameter.'
    ),
    ...toImplementationTodos(
        '7.G.B.4-derive-circle-area-circumference-relation',
        circleAreaCircumferenceDerivationBuilder,
        circleMeasureFormulasPackage,
        'Explain how rearranged sectors approach a rectangle with base C/2 and height r, giving the circle area A = Cr/2.'
    ),
    ...toImplementationTodos(
        '7.G.B.5-model-and-solve-unknown-angle',
        unknownAngleEquationBuilder,
        angleRelationEquationsPackage,
        'Use the marked angle relationship to write an equation, show the algebraic steps, and give the requested angle in degrees.'
    ),
    ...toImplementationTodos(
        '7.G.B.6-measure-polygonal-area',
        compositePolygonalAreaBuilder,
        compositePolygonMeasurementPackage,
        'Identify nonoverlapping pieces of a region, use the necessary dimensions to calculate each area, and add their areas in square units.'
    ),
    ...toImplementationTodos(
        '7.G.B.6-measure-prism-volume',
        prismVolumeBuilder,
        compositePrismVolumesPackage,
        'Find a nonrectangular base area and multiply by perpendicular height, or decompose a joined solid and add the component volumes.'
    ),
    ...toImplementationTodos(
        '7.G.B.6-measure-exterior-surface-area',
        exteriorSurfaceAreaBuilder,
        compositeSolidBoundariesPackage,
        'Identify the exposed faces or face portions of the solid and sum their areas in square units, excluding any hidden contact surfaces.'
    ),
    ...toImplementationTodos(
        '7.SP.A.1-explain-sample-to-population-inference',
        samplePopulationInferenceBuilder,
        populationSamplingPackage,
        'Explain what a finding shows about the observed sample and what it suggests about the population from which it was drawn.'
    ),
    ...toImplementationTodos(
        '7.SP.A.1-judge-representativeness',
        sampleRepresentativenessBuilder,
        populationSamplingPackage,
        'Compare sampling designs and explain which supports the population claim, identifying any group systematically missed.'
    ),
    ...toImplementationTodos(
        '7.SP.A.1-explain-random-sampling',
        randomSamplingExplanationBuilder,
        populationSamplingPackage,
        'Explain how a simple random draw limits selection bias and why a particular sample can still be unbalanced.'
    ),
    ...toImplementationTodos(
        '7.SP.A.2-infer-population-characteristic',
        populationCharacteristicInferenceBuilder,
        populationSamplingPackage,
        'Use a simple random sample to estimate a population mean or proportion and interpret that estimate in context.'
    ),
    ...toImplementationTodos(
        '7.SP.A.2-generate-repeated-estimates',
        repeatedSampleEstimatesBuilder,
        populationSamplingPackage,
        'Draw or simulate several samples of equal size, compute the same statistic for each, and describe how the estimates vary.'
    ),
    ...toImplementationTodos(
        '7.SP.B.3-assess-distribution-overlap',
        distributionOverlapBuilder,
        twoSampleComparisonsPackage,
        'Use aligned dot plots to assess overlap and express the distance between their centers in units of their common spread.'
    ),
    ...toImplementationTodos(
        '7.SP.B.4-infer-population-difference',
        populationDifferenceInferenceBuilder,
        twoSampleComparisonsPackage,
        'Compare the centers and spreads of two random samples and draw a tentative conclusion about their populations.'
    ),
    ...toImplementationTodos(
        '7.SP.C.5-interpret-event-likelihood',
        eventLikelihoodInterpretationBuilder,
        finiteChanceProcessesPackage,
        'Interpret an assigned probability as a likelihood for the named event, including chances close to zero, one half, or one.'
    ),
    ...toImplementationTodos(
        '7.SP.C.5-order-event-likelihoods',
        eventLikelihoodOrderingBuilder,
        finiteChanceProcessesPackage,
        'Order named events by their assigned chances, preserving ties, and explain what that order means for their likelihoods.'
    ),
    ...toImplementationTodos(
        '7.SP.C.6-estimate-event-probability',
        eventProbabilityEstimationBuilder,
        finiteChanceProcessesPackage,
        'Collect outcomes from repeated observations or a probability simulation and estimate the event probability using cumulative relative frequency.'
    ),
    ...toImplementationTodos(
        '7.SP.C.6-predict-relative-frequency',
        relativeFrequencyPredictionBuilder,
        finiteChanceProcessesPackage,
        'Use a stated probability to predict the approximate relative frequency of an event over many trials and explain why the count can vary.'
    ),
    ...toImplementationTodos(
        '7.SP.C.7a-develop-uniform-model',
        uniformProbabilityModelBuilder,
        finiteChanceProcessesPackage,
        'Assign equal probability to each elementary outcome of a finite sample space and show that the probabilities sum to one.'
    ),
    ...toImplementationTodos(
        '7.SP.C.7a-use-uniform-model',
        uniformEventProbabilityBuilder,
        finiteChanceProcessesPackage,
        'Identify the favorable outcomes in an equiprobable sample space and find the fraction of all outcomes that satisfy the event.'
    ),
    ...toImplementationTodos(
        '7.SP.C.7b-develop-empirical-model',
        empiricalProbabilityModelBuilder,
        finiteChanceProcessesPackage,
        'Assign probabilities to the outcomes from their observed relative frequencies, then use the model to answer an event question.'
    ),
    ...toImplementationTodos(
        '7.SP.C.7b-assess-model-agreement',
        probabilityModelAgreementBuilder,
        finiteChanceProcessesPackage,
        'Compare the model probabilities with relative frequencies from a separate trial record and judge agreement in light of the number of trials.'
    ),
    ...toImplementationTodos(
        '7.SP.C.7b-explain-model-discrepancy',
        probabilityModelDiscrepancyBuilder,
        finiteChanceProcessesPackage,
        'Use the model assumptions and the observed trial conditions to explain a plausible cause of a discrepancy.'
    )
];

const compoundChanceOntology = defineOntologyPackage({
    id: 'compound-chance',
    description: 'Place CompoundEvent in ComplexityScope alongside StepComplexity. JointTrialOutcome and CombinedEventConditions '
        + 'specialize CompoundEvent and can apply together. JointTrialOutcome groups component observations into one trial. '
        + 'Its FixedLengthJointTrial specialization requires a fixed number of at least two observations. '
        + 'In OutcomeDependentStoppingTrial the observations determine when the trial ends. '
        + 'CombinedEventConditions requires testing an explicit combination of conditions for event membership.',
    changes: [{
        dimension: 'Scope',
        entities: [
            'CompoundEvent',
            'JointTrialOutcome',
            'FixedLengthJointTrial',
            'OutcomeDependentStoppingTrial',
            'CombinedEventConditions'
        ]
    }]
});

export const ontologyTodos: OntologyTodo[] = [
    toOntologyTodo(
        '7.SP.C.8a', 'Explain a compound probability from equally likely outcomes', compoundChanceOntology,
        'Explain why the favorable count divided by the total count gives the event probability when all elementary outcomes are equally likely. '
            + 'Use FixedLengthJointTrial for the ordered outcomes of two independent fair dice, or CombinedEventConditions for a card that must be both red and a face card.'
    ),
    toOntologyTodo(
        '7.SP.C.8b', 'Represent a compound sample space', compoundChanceOntology,
        'List or diagram the complete trial records. Use JointTrialOutcome for unspecified length, FixedLengthJointTrial for two tosses, '
            + 'or OutcomeDependentStoppingTrial when tossing until heads or a two-toss limit. The terminal records H, TH and TT have different probabilities.'
    ),
    toOntologyTodo(
        '7.SP.C.8b', 'Identify the outcomes in a compound event', compoundChanceOntology,
        'Select the outcomes satisfying an everyday description. Double sixes uses FixedLengthJointTrial and CombinedEventConditions. '
            + 'Testing whether a single card is red or a face card uses CombinedEventConditions.'
    ),
    toOntologyTodo(
        '7.SP.C.8c', 'Design a simulation for a compound event', compoundChanceOntology,
        'Specify the random-input mapping, complete trial and hit rule. To model the first type-A donor arriving fourth or later, '
            + 'draw three donors and test whether all are non-A (FixedLengthJointTrial), '
            + 'or draw until the first A and test its position (OutcomeDependentStoppingTrial). '
            + 'Use JointTrialOutcome if the design is left open, or CombinedEventConditions for combined tests on one draw.'
    ),
    toOntologyTodo(
        '7.SP.C.8c', 'Run a compound simulation and estimate the event probability', compoundChanceOntology,
        'Run the supplied FixedLengthJointTrial or OutcomeDependentStoppingTrial and divide the number of hits by the number of completed trials. '
            + 'Use SamplingSimulation, RelativeFrequency, MonteCarloEstimation and SimulationEvidence for the estimate. '
            + 'Add CombinedEventConditions when scoring each trial requires combining explicit tests.'
    )
];

export const beyondScope: BeyondScopeEntry[] = [{
    standardId: '7.EE.B.3',
    title: 'Verify unaided mental computation during an estimate',
    description: 'A written estimate can show the chosen benchmark and the reasonableness judgment. '
        + 'Verifying that the learner actually computed it mentally requires observing their process.'
}];

export const equivalentTargets: TargetEquivalence[] = [];
