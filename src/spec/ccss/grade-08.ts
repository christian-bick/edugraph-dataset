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

// The Number System (8.NS)

const classifyIrrationalNumbersBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RationalNumberCharacterization,
    Scope.IrrationalNumbers,
    Ability.ConceptClassification
]);

const interpretRealDecimalExpansionsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.DecimalNotation,
    Scope.RealNumbers,
    Ability.ConceptGeneralization
]);

const showRationalDecimalPeriodicityBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RationalNumberCharacterization,
    Scope.RationalNumbers,
    Ability.DeductiveReasoning
]);

const convertRepeatingDecimalsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.DecimalEquivalence, Area.RationalNumberCharacterization,
    Scope.RationalNumbers,
    Ability.ProcedureExecution
]);

const compareIrrationalsByBoundsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericApproximation, Area.NumericInequality,
        Scope.IrrationalNumbers,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([[Scope.Less], [Scope.Greater]]);

const locateIrrationalsByBoundsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.NumericApproximation,
    Scope.IrrationalNumbers, Scope.Numberline,
    Ability.VisualArticulation
]);

const estimateIrrationalExpressionsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ArithmeticExpression, Area.NumericApproximation,
    Scope.IrrationalNumbers,
    Ability.ProcedureExecution
]);

// Expressions and Equations (8.EE)

const rewriteIntegerPowersBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ArithmeticExpression, Area.ExponentLaws,
        Scope.IntegerExponent,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([[], [Scope.PositiveExponent], [Scope.NegativeExponent]]);

const recognizeRootTwoIrrationalBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Root, Area.RationalNumberCharacterization,
    Scope.IrrationalNumbers,
    Ability.ConceptClassification
]);

const representPowerEquationSolutionsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Root, Area.RootIndex, Area.EquationSolving, Area.SolutionSet,
    Scope.SingleVariable,
    Ability.Formalization
]);

const evaluatePerfectPowerRootsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Root, Area.RootIndex,
    Scope.IntegerNumbers,
    Ability.ProcedureExecution
]);

const estimateOneDigitPowersOfTenBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericApproximation,
        Scope.IntegerExponent, Scope.ScientificExponentNotation,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([[Scope.PositiveExponent], [Scope.NegativeExponent]]);

const compareEstimatedMagnitudesBuilder = new DatasetPermutationBuilder().addLabels([
    Area.NumericApproximation, Area.Division,
    Scope.IntegerExponent, Scope.ScientificExponentNotation,
    Ability.ProcedureExecution
]);

const scientificInputNotations = [[], [Scope.DecimalNumbers]];

const scientificAdditionBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Addition,
        Scope.IntegerExponent, Scope.ScientificExponentNotation,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants(scientificInputNotations);

const scientificSubtractionBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Subtraction,
        Scope.IntegerExponent, Scope.ScientificExponentNotation,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants(scientificInputNotations);

const scientificMultiplicationBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Multiplication,
        Scope.IntegerExponent, Scope.ScientificExponentNotation,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants(scientificInputNotations);

const scientificDivisionBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Division,
        Scope.IntegerExponent, Scope.ScientificExponentNotation,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants(scientificInputNotations);

const selectMeasurementUnitBuilder = new DatasetPermutationBuilder().addLabels([
    Area.UnitScaleRelation, Area.UnitConversion,
    Scope.ScientificExponentNotation,
    Ability.Interpretation, Ability.Formalization
]);

const interpretCalculatorNotationBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Exponentiation,
    Scope.IntegerExponent, Scope.ScientificExponentNotation, Scope.NumericalCalculator,
    Ability.Interpretation
]);

const graphProportionsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.DirectProportionalDependence, Area.LineGraphing,
    Scope.CartesianCoordinateSystem,
    Ability.VisualArticulation
]);

const interpretUnitRateAsSlopeBuilder = new DatasetPermutationBuilder().addLabels([
    Area.DirectProportionalDependence, Area.Slope,
    Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation,
    Ability.Interpretation, Ability.VisualReception
]);

const functionRepresentations = [
    Scope.GraphicalAlgebraicRepresentation,
    Scope.SymbolicAlgebraicRepresentation,
    Scope.TabularAlgebraicRepresentation,
    Scope.VerbalAlgebraicRepresentation
];
// Swapping the two functions changes the example while preserving the target's label set.
const representationPairs = functionRepresentations.flatMap((first, index) =>
    functionRepresentations.slice(index + 1).map(second => [first, second])
);

const compareProportionalRepresentationsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.DirectProportionalDependence,
        Ability.Interpretation
    ])
    .applyLabelVariants(representationPairs);

const explainInvariantSlopeBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Slope, Area.SimilarityRelation, Area.RightTriangle,
    Scope.CartesianCoordinateSystem,
    Ability.VisualReception, Ability.DeductiveReasoning
]);

const deriveOriginLineEquationBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Slope, Area.DirectProportionalDependence, Area.ProportionExpression,
    Scope.CartesianCoordinateSystem,
    Ability.ProcedureDerivation, Ability.Formalization
]);

const deriveInterceptLineEquationBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Slope, Area.AffineExpressionDependence, Area.ConstantTerm, Area.Equation,
    Scope.CartesianCoordinateSystem,
    Ability.ProcedureDerivation, Ability.Formalization
]);

const constructEquationsBySolutionCountBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.Equation, Area.SolutionSet,
        Scope.SingleVariable,
        Ability.ConceptSpecification, Ability.Formalization
    ])
    .applyLabelVariants([[], [Scope.ExpressionOnBothSides]]);

// Statement shape counts composite sides, independently of where the variable occurs.
const equationSideStructures = [[Scope.ExpressionOnOneSide], [Scope.ExpressionOnBothSides]];

const classifyByEquivalentTransformationsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.EquationSolving, Area.SolutionSet,
        Area.ConstraintTransformationLogic,
        Scope.SingleVariable,
        Ability.ProcedureExecution, Ability.ConceptClassification
    ])
    .applyLabelVariants(equationSideStructures);

const solveRationalAffineEquationsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.EquationSolving,
        Scope.SingleVariable, Scope.RationalNumbers,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants(equationSideStructures)
    .applyLabelVariants([
        [],
        [Area.DistributingLinearCombinations],
        [Area.CollectingLinearTerms],
        [Area.DistributingLinearCombinations, Area.CollectingLinearTerms]
    ]);

const explainSimultaneousIntersectionBuilder = new DatasetPermutationBuilder().addLabels([
    Area.SystemOfEquations, Area.LinearSystemSolutionSet, Area.RelationSatisfaction,
    Area.IntersectionRelation,
    Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation,
    Ability.Interpretation, Ability.VisualReception
]);

const solveLinearSystemsAlgebraicallyBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.SystemOfEquations, Area.SystemSolving, Area.LinearSystemSolutionSet,
        Scope.SymbolicAlgebraicRepresentation,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([[Area.SystemSubstitution], [Area.SystemElimination]]);

const estimateLinearSystemsGraphicallyBuilder = new DatasetPermutationBuilder().addLabels([
    Area.SystemOfEquations, Area.LinearSystemSolutionSet, Area.IntersectionRelation,
    Area.NumericApproximation, Area.LineGraphing,
    Scope.CartesianCoordinateSystem,
    Ability.VisualArticulation
]);

const inspectSimpleLinearSystemsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.SystemOfEquations, Area.LinearSystemSolutionSet,
    Scope.SymbolicAlgebraicRepresentation,
    Ability.LogicalInference
]);

const storyVariants = [[], [Ability.TextualReception]];

const modelAndSolveLinearSystemsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.SystemOfEquations, Area.AlgebraicModeling, Area.SystemSolving,
        Area.LinearSystemSolutionSet,
        Ability.Formalization, Ability.ProcedureExecution
    ])
    .applyLabelVariants(storyVariants);

// Functions (8.F)

const recognizeSingleOutputRuleBuilder = new DatasetPermutationBuilder().addLabels([
    Area.NumericFunction,
    Ability.ConceptClassification
]);

const interpretFunctionGraphBuilder = new DatasetPermutationBuilder().addLabels([
    Area.NumericFunction, Area.OrderedCoordinatePair,
    Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem,
    Ability.Interpretation, Ability.VisualReception
]);

const compareFunctionPropertiesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction,
        Ability.Interpretation
    ])
    .applyLabelVariants([[Area.AverageRateOfChange], [Area.FunctionMonotonicity]])
    .applyLabelVariants(representationPairs);

const interpretAffineLineBuilder = new DatasetPermutationBuilder().addLabels([
    Area.NumericFunction, Area.AffineExpressionDependence, Area.Equation,
    Scope.SymbolicAlgebraicRepresentation, Scope.GraphicalAlgebraicRepresentation,
    Ability.Interpretation
]);

const giveNonlinearExampleBuilder = new DatasetPermutationBuilder().addLabels([
    Area.NumericFunction, Area.AverageRateOfChange,
    Ability.ConceptSpecification
]);

const constructLinearModelBuilder = new DatasetPermutationBuilder().addLabels([
    Area.AlgebraicModeling, Area.AffineExpressionDependence, Area.NumericFunction,
    Area.Equation, Area.IndependentVariable, Area.DependentVariable,
    Ability.TextualReception, Ability.Formalization
]);

const determineRateAndInitialValueBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Area.AffineExpressionDependence, Area.AverageRateOfChange,
        Area.ConstantTerm,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([
        [Area.OrderedCoordinatePair],
        [Scope.TabularAlgebraicRepresentation],
        [Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem],
        [Scope.VerbalAlgebraicRepresentation]
    ]);

const interpretRateAndInitialValueBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Area.AffineExpressionDependence, Area.AverageRateOfChange,
        Area.ConstantTerm,
        Ability.Interpretation
    ])
    .applyLabelVariants([
        [Scope.TabularAlgebraicRepresentation],
        [Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem]
    ]);

const describeQualitativeGraphBuilder = new DatasetPermutationBuilder().addLabels([
    Area.NumericFunction, Area.FunctionMonotonicity, Area.FunctionSlope,
    Scope.GraphicalAlgebraicRepresentation,
    Ability.VisualReception, Ability.Interpretation
]);

const sketchDescribedGraphBuilder = new DatasetPermutationBuilder().addLabels([
    Area.NumericFunction, Area.FunctionMonotonicity, Area.FunctionSlope,
    Scope.VerbalAlgebraicRepresentation, Scope.GraphicalAlgebraicRepresentation,
    Ability.TextualReception, Ability.VisualArticulation
]);

// Geometry (8.G)

const individualRigidMotions = [[Area.Rotation], [Area.Reflection], [Area.Translation]];
const rigidMotionSequences = [...individualRigidMotions, [Area.Rotation, Area.Reflection, Area.Translation]];

const verifyLineImagesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Line,
        Scope.VisualGeometry,
        Ability.HypothesisValidation
    ])
    .applyLabelVariants(individualRigidMotions);

const verifySegmentLengthBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.LineSegment, Area.MeasuringLength,
        Scope.VisualGeometry,
        Ability.HypothesisValidation
    ])
    .applyLabelVariants(individualRigidMotions);

const verifyAngleMeasureBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Angle,
        Scope.VisualGeometry, Scope.DegreeScale,
        Ability.HypothesisValidation
    ])
    .applyLabelVariants(individualRigidMotions);

const verifyParallelImagesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ParallelismRelation,
        Scope.VisualGeometry,
        Ability.HypothesisValidation
    ])
    .applyLabelVariants(individualRigidMotions);

const interpretCongruenceCriterionBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.CongruenceRelation,
        Scope.TwoDimensional,
        Ability.SpatialInterpretation, Ability.TextualArticulation
    ])
    .applyLabelVariants(rigidMotionSequences);

const describeCongruenceSequenceBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.CongruenceRelation,
        Scope.TwoDimensional,
        Ability.SpatialGeneration, Ability.TextualArticulation
    ])
    .applyLabelVariants(rigidMotionSequences);

const describeCoordinateEffectsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.OrderedCoordinatePair,
        Scope.TwoDimensional, Scope.CartesianCoordinateSystem,
        Ability.SpatialInterpretation, Ability.TextualArticulation
    ])
    .applyLabelVariants([[Area.Dilation], ...individualRigidMotions]);

const interpretSimilarityCriterionBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.SimilarityRelation, Area.Dilation,
        Scope.TwoDimensional,
        Ability.SpatialInterpretation, Ability.TextualArticulation
    ])
    .applyLabelVariants([[], ...rigidMotionSequences]);

const describeSimilaritySequenceBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.SimilarityRelation, Area.Dilation,
        Scope.TwoDimensional,
        Ability.SpatialGeneration, Ability.TextualArticulation
    ])
    .applyLabelVariants([[], ...rigidMotionSequences]);

const establishTriangleAngleSumBuilder = new DatasetPermutationBuilder().addLabels([
    Area.TriangleAngleSum,
    Ability.DeductiveReasoning, Ability.TextualArticulation
]);

const establishExteriorAngleBuilder = new DatasetPermutationBuilder().addLabels([
    Area.TriangleExteriorAngleTheorem,
    Ability.DeductiveReasoning, Ability.TextualArticulation
]);

const establishTransversalAnglesBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ParallelTransversalAngleTheorem,
    Ability.DeductiveReasoning, Ability.TextualArticulation
]);

const establishAaSimilarityBuilder = new DatasetPermutationBuilder().addLabels([
    Area.AATriangleSimilarity,
    Ability.DeductiveReasoning, Ability.TextualArticulation
]);

const explainPythagoreanProofBuilder = new DatasetPermutationBuilder().addLabels([
    Area.PythagoreanTheorem, Area.ShapeDecomposition, Area.AreaCalculation,
    Ability.DeductiveReasoning, Ability.TextualArticulation
]);

const explainPythagoreanConverseBuilder = new DatasetPermutationBuilder().addLabels([
    Area.PythagoreanTheorem, Area.SSSTriangleCongruence,
    Ability.DeductiveReasoning, Ability.TextualArticulation
]);

const forwardOrInverse = [[Ability.ProcedureExecution], [Ability.ProcedureInversion]];

const findMissingSideBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.PythagoreanTheorem, Area.RightTriangle, Area.LengthCalculation
    ])
    .applyLabelVariants([[Scope.TwoDimensional], [Scope.ThreeDimensional]])
    .applyLabelVariants(forwardOrInverse)
    .applyLabelVariants(storyVariants);

const findCoordinateDistanceBuilder = new DatasetPermutationBuilder().addLabels([
    Area.PythagoreanTheorem, Area.CoordinateDistance,
    Scope.CartesianCoordinateSystem,
    Ability.ProcedureExecution
]);

const curvedSolids = [[Area.Cone], [Area.Cylinder], [Area.Sphere]];

const recallSolidVolumeFormulasBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.VolumeCalculation, Area.Pi, Area.Equation,
        Ability.Formalization
    ])
    .applyLabelVariants(curvedSolids);

const useSolidVolumeFormulasBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.VolumeCalculation, Area.Pi, Area.Equation
    ])
    .applyLabelVariants(curvedSolids)
    .applyLabelVariants(forwardOrInverse)
    .applyLabelVariants(storyVariants);

// Statistics and Probability (8.SP)

const constructBivariateScatterPlotBuilder = new DatasetPermutationBuilder().addLabels([
    Area.OrderedCoordinatePair, Area.PointPlotting,
    Scope.ScatterPlot,
    Ability.VisualArticulation
]);

const recognizeLinearModelApplicabilityBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RegressionModel, Area.AffineExpressionDependence,
    Scope.ScatterPlot,
    Ability.ProcedureApplicability
]);

const fitInformalLineBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RegressionModel, Area.AffineExpressionDependence, Area.LineGraphing,
    Scope.ScatterPlot,
    Ability.VisualArticulation
]);

const assessInformalLineFitBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RegressionModel, Area.RegressionResidual, Area.AffineExpressionDependence,
    Scope.ScatterPlot,
    Ability.Evaluation
]);

const solveWithLinearStatisticalModelBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RegressionModel, Area.AffineExpressionDependence, Area.Equation,
    Scope.SymbolicAlgebraicRepresentation,
    Ability.ProcedureExecution
]);

const interpretStatisticalModelParametersBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RegressionModel, Area.AffineExpressionDependence, Area.AverageRateOfChange,
    Area.ConstantTerm,
    Scope.SymbolicAlgebraicRepresentation,
    Ability.Interpretation
]);

const frequencyMeasures = [[Area.FrequencyDistribution], [Area.RelativeFrequency]];

const constructTwoWayTableBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Scope.TwoWayTable,
        Ability.VisualArticulation
    ])
    .applyLabelVariants(frequencyMeasures);

const interpretTwoWayTableBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Scope.TwoWayTable,
        Ability.Interpretation
    ])
    .applyLabelVariants(frequencyMeasures);

const assessConditionalAssociationBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ConditionalRelativeFrequency, Area.ContingencyAssociation,
    Scope.TwoWayTable,
    Ability.ProcedureExecution, Ability.ResultInterpretation
]);

// Implementation packages shared by the competencies below.

const realNumberCharacterizationsPackage = defineImplementationPackage({
    id: 'real-number-characterizations',
    description: 'Connect real numbers with decimal expansions and use exact evidence to classify irrational numbers, including √2.',
    generators: [{module: 'real-number-characterizations', strategy: 'new'}],
    views: [
        {module: 'irrational-number-classification', strategy: 'new'},
        {module: 'real-decimal-expansion-explanation', strategy: 'new'}
    ]
});

const rationalDecimalPeriodicityPackage = defineImplementationPackage({
    id: 'rational-decimal-periodicity',
    description: 'Use long-division remainders to explain why a rational decimal terminates or eventually repeats.',
    generators: [{module: 'rational-decimal-expansions', strategy: 'reuse'}],
    views: [{module: 'rational-decimal-periodicity-explanation', strategy: 'new'}]
});

const repeatingDecimalConversionPackage = defineImplementationPackage({
    id: 'repeating-decimal-conversion',
    description: 'Recover exact fractions from marked repeating decimals, including pure repeats and multi-digit periods.',
    generators: [{module: 'rational-decimal-expansions', strategy: 'expand'}],
    views: [{module: 'repeating-decimal-to-fraction', strategy: 'new'}]
});

const irrationalRationalBoundsPackage = defineImplementationPackage({
    id: 'irrational-rational-bounds',
    description: 'Use rational bounds of increasing precision to order, locate and estimate quantities involving irrational numbers.',
    generators: [{module: 'irrational-rational-bounds', strategy: 'new'}],
    views: [
        {module: 'irrational-bound-comparison', strategy: 'new'},
        {module: 'irrational-numberline-positioning', strategy: 'new'},
        {module: 'irrational-expression-estimation', strategy: 'new'}
    ]
});

const integerExponentIdentitiesPackage = defineImplementationPackage({
    id: 'integer-exponent-identities',
    description: 'Generate equivalent numerical expressions with integer exponent laws and valid base restrictions.',
    generators: [{module: 'numerical-exponent-identities', strategy: 'new'}],
    views: [{module: 'numerical-power-law-rewrite', strategy: 'new'}]
});

const elementaryRadicalRelationsPackage = defineImplementationPackage({
    id: 'elementary-radical-relations',
    description: 'Represent real solutions of square and cube equations and evaluate roots of small perfect powers.',
    generators: [{module: 'elementary-radical-relations', strategy: 'new'}],
    views: [
        {module: 'radical-equation-solution-notation', strategy: 'new'},
        {module: 'perfect-power-root-evaluation', strategy: 'new'}
    ]
});

const scientificMagnitudePackage = defineImplementationPackage({
    id: 'scientific-magnitude',
    description: 'Estimate and compare very large or small quantities and interpret scientific notation on a calculator.',
    generators: [{module: 'scientific-notation-quantities', strategy: 'new'}],
    views: [
        {module: 'scientific-magnitude-estimation', strategy: 'new'},
        {module: 'scientific-magnitude-factor', strategy: 'new'},
        {module: 'scientific-calculator-interpretation', strategy: 'new'}
    ]
});

const scientificNotationArithmeticPackage = defineImplementationPackage({
    id: 'scientific-notation-arithmetic',
    description: 'Calculate with normalized scientific notation and with mixed scientific and ordinary decimal inputs.',
    generators: [{module: 'scientific-notation-arithmetic', strategy: 'new'}],
    views: [{module: 'scientific-notation-calculation', strategy: 'new'}]
});

const scientificMeasurementUnitsPackage = defineImplementationPackage({
    id: 'scientific-measurement-units',
    description: 'Choose a useful measurement unit and express the rescaled value in scientific notation.',
    generators: [{module: 'scientific-measurements', strategy: 'new'}],
    views: [{module: 'scientific-measurement-unit-selection', strategy: 'new'}]
});

const proportionalLinesPackage = defineImplementationPackage({
    id: 'proportional-lines',
    description: 'Graph proportional relationships and interpret the unit rate as signed rise per unit run.',
    generators: [{module: 'direct-proportion-relations', strategy: 'expand'}],
    views: [
        {module: 'proportional-line-graphing', strategy: 'new'},
        {module: 'proportional-unit-rate-slope', strategy: 'new'}
    ]
});

const crossRepresentationFunctionComparisonPackage = defineImplementationPackage({
    id: 'cross-representation-function-comparison',
    description: 'Compare two functions in different representations, including unit rates of proportional relationships.',
    generators: [{module: 'paired-function-relations', strategy: 'new'}],
    views: [
        {module: 'proportional-rate-comparison', strategy: 'new'},
        {module: 'function-property-comparison', strategy: 'new'}
    ]
});

const slopeTriangleDerivationsPackage = defineImplementationPackage({
    id: 'slope-triangle-derivations',
    description: 'Use similar slope triangles to explain constant slope and derive the equations of nonvertical lines.',
    generators: [{module: 'slope-triangle-configurations', strategy: 'new'}],
    views: [
        {module: 'constant-slope-triangle-explanation', strategy: 'new'},
        {module: 'origin-line-equation-derivation', strategy: 'new'},
        {module: 'intercept-line-equation-derivation', strategy: 'new'}
    ]
});

const singleVariableAffineEquationsPackage = defineImplementationPackage({
    id: 'single-variable-affine-equations',
    description: 'Construct, simplify and solve one-variable affine equations with rational coefficients and varied solution sets.',
    generators: [{module: 'single-variable-affine-equations', strategy: 'new'}],
    views: [
        {module: 'equation-solution-count-construction', strategy: 'new'},
        {module: 'equation-solution-count-reduction', strategy: 'new'},
        {module: 'rational-affine-equation-solve', strategy: 'new'}
    ]
});

const planarLinearSystemsPackage = defineImplementationPackage({
    id: 'planar-linear-systems',
    description: 'Connect two simultaneous affine equations to their graphs and solve the system in mathematical and contextual tasks.',
    generators: [{module: 'planar-linear-systems', strategy: 'new'}],
    views: [
        {module: 'linear-system-intersection-explanation', strategy: 'new'},
        {module: 'linear-system-algebraic-solve', strategy: 'new'},
        {module: 'linear-system-graphical-estimate', strategy: 'new'},
        {module: 'linear-system-inspection', strategy: 'new'},
        {module: 'linear-system-model-solve', strategy: 'new'},
        {module: 'linear-system-model-solve-story', strategy: 'new'}
    ]
});

const functionCorrespondencesPackage = defineImplementationPackage({
    id: 'function-correspondences',
    description: 'Classify input–output rules and connect a function graph with its complete set of ordered pairs.',
    generators: [{module: 'function-correspondences', strategy: 'new'}],
    views: [
        {module: 'function-rule-classification', strategy: 'new'},
        {module: 'function-graph-correspondence', strategy: 'new'}
    ]
});

const functionGraphsAndShapePackage = defineImplementationPackage({
    id: 'function-graphs-and-shape',
    description: 'Connect affine and nonlinear rules to their graphs and describe or sketch qualitative graph features.',
    generators: [{module: 'function-graphs', strategy: 'new'}],
    views: [
        {module: 'affine-rule-graph-interpretation', strategy: 'new'},
        {module: 'nonlinear-function-example', strategy: 'new'},
        {module: 'function-graph-description', strategy: 'new'},
        {module: 'function-qualitative-sketch', strategy: 'new'}
    ]
});

const affineQuantityModelsPackage = defineImplementationPackage({
    id: 'affine-quantity-models',
    description: 'Construct an affine quantity model and determine or interpret its rate of change and initial value.',
    generators: [{module: 'algebra-covariation', strategy: 'expand'}],
    views: [
        {module: 'algebra-dependent-equation-model', strategy: 'expand'},
        {module: 'affine-parameter-determination', strategy: 'new'},
        {module: 'affine-parameter-interpretation', strategy: 'new'}
    ]
});

const planeTransformationTasksPackage = defineImplementationPackage({
    id: 'plane-transformation-tasks',
    description: 'Test rigid-motion invariants and exhibit coordinate transformations, congruences and similarities.',
    generators: [{module: 'plane-transformation-relations', strategy: 'new'}],
    views: [
        {module: 'plane-transformation-experiment', strategy: 'new'},
        {module: 'plane-transformation-criterion', strategy: 'new'},
        {module: 'plane-transformation-sequence', strategy: 'new'},
        {module: 'plane-transformation-coordinate-effects', strategy: 'new'}
    ]
});

const planeAngleArgumentsPackage = defineImplementationPackage({
    id: 'plane-angle-arguments',
    description: 'Justify triangle and transversal angle relationships and the angle-angle similarity criterion.',
    generators: [{module: 'plane-angle-theorem-relations', strategy: 'new'}],
    views: [{module: 'plane-angle-informal-argument', strategy: 'new'}]
});

const pythagoreanProofsPackage = defineImplementationPackage({
    id: 'pythagorean-proofs',
    description: 'Explain the Pythagorean theorem by rearrangement and its converse by constructing a congruent right triangle.',
    generators: [{module: 'pythagorean-proof-relations', strategy: 'new'}],
    views: [{module: 'pythagorean-proof-explanation', strategy: 'new'}]
});

const pythagoreanLengthProblemsPackage = defineImplementationPackage({
    id: 'pythagorean-length-problems',
    description: 'Use perpendicular components to find right-triangle side lengths and distances between coordinate points.',
    generators: [{module: 'pythagorean-length-relations', strategy: 'new'}],
    views: [
        {module: 'pythagorean-hypotenuse', strategy: 'new'},
        {module: 'pythagorean-leg', strategy: 'new'},
        {module: 'pythagorean-hypotenuse-story', strategy: 'new'},
        {module: 'pythagorean-leg-story', strategy: 'new'},
        {module: 'pythagorean-coordinate-distance', strategy: 'new'}
    ]
});

const curvedSolidVolumeFormulasPackage = defineImplementationPackage({
    id: 'curved-solid-volume-formulas',
    description: 'Recall and use cone, cylinder and sphere volume formulas in direct, inverse and contextual problems.',
    generators: [{module: 'curved-solid-volume-relations', strategy: 'new'}],
    views: [
        {module: 'curved-solid-volume-formula-recall', strategy: 'new'},
        {module: 'volume-formula-execution', strategy: 'expand'},
        {module: 'curved-solid-volume-inversion', strategy: 'new'},
        {module: 'volume-formula-story', strategy: 'expand'},
        {module: 'curved-solid-volume-inversion-story', strategy: 'new'}
    ]
});

const bivariateMeasurementModelsPackage = defineImplementationPackage({
    id: 'bivariate-measurement-models',
    description: 'Plot paired measurements, fit and assess an informal straight line, and interpret its predictions and parameters.',
    generators: [{module: 'bivariate-measurements', strategy: 'new'}],
    views: [
        {module: 'scatter-plot-construction', strategy: 'new'},
        {module: 'linear-model-applicability', strategy: 'new'},
        {module: 'scatter-plot-line-fit', strategy: 'new'},
        {module: 'scatter-plot-fit-assessment', strategy: 'new'},
        {module: 'bivariate-model-prediction', strategy: 'new'},
        {module: 'bivariate-parameter-interpretation', strategy: 'new'}
    ]
});

const bivariateCategoricalTablesPackage = defineImplementationPackage({
    id: 'bivariate-categorical-tables',
    description: 'Construct and interpret two-way tables, then compare conditional relative frequencies across groups.',
    generators: [{module: 'bivariate-categorical-data', strategy: 'new'}],
    views: [
        {module: 'two-way-table-construction', strategy: 'new'},
        {module: 'two-way-table-interpretation', strategy: 'new'},
        {module: 'conditional-association-interpretation', strategy: 'new'}
    ]
});

const qualitativeBivariateAssociationPackage = defineOntologyPackage({
    id: 'qualitative-bivariate-association',
    description: 'Describe direction, form, clustering and outliers in paired quantitative measurements.',
    changes: [{dimension: 'Area', entities: ['QualitativeBivariateAssociation']}]
});

export const spec: CompetencyTarget[] = [];

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos(
        '8.NS.A.1-classify-irrational-numbers', classifyIrrationalNumbersBuilder, realNumberCharacterizationsPackage,
        'Classify a real quantity from decisive evidence such as a specified non-eventually-periodic'
        + ' expansion. State why no integer quotient can name it. A finite string of displayed digits is'
        + ' insufficient.'
    ),
    ...toImplementationTodos(
        '8.NS.A.1-interpret-real-decimal-expansions', interpretRealDecimalExpansionsBuilder, realNumberCharacterizationsPackage,
        'Use successive tenths, hundredths and later decimal intervals containing a specified real'
        + ' value. Explain how each refinement supplies a next digit for rational and irrational values.'
        + ' Include a terminating expansion with a zero tail. Use a consistent endpoint convention.'
    ),
    ...toImplementationTodos(
        '8.NS.A.1-show-rational-decimal-periodicity', showRationalDecimalPeriodicityBuilder, rationalDecimalPeriodicityPackage,
        'Use the supplied quotient digits and remainder traces. For any denominator b > 0, explain why'
        + ' remainders lie in 0 through b−1, why a zero remainder permits a zero tail, and why recurrence'
        + ' of a nonzero remainder reproduces the same subsequent digits.'
    ),
    ...toImplementationTodos(
        '8.NS.A.1-convert-repeating-decimals', convertRepeatingDecimalsBuilder, repeatingDecimalConversionPackage,
        'Given signed decimal digits and an explicitly marked repeating block, recover a fraction and'
        + ' justify the equality by shifting and subtracting, or by an equivalent exact method. Include'
        + ' pure repeats, mixed repeats with a nonrepeating prefix, multi-digit periods and terminating'
        + ' zero tails.'
    ),
    ...toImplementationTodos(
        '8.NS.A.2-compare-irrationals-by-bounds', compareIrrationalsByBoundsBuilder, irrationalRationalBoundsPackage,
        'Given two exact irrational expressions, refine rational bounds until the intervals separate,'
        + ' then give the correct order. Label each bound so rounding cannot reverse the comparison.'
    ),
    ...toImplementationTodos(
        '8.NS.A.2-locate-irrationals-by-bounds', locateIrrationalsByBoundsBuilder, irrationalRationalBoundsPackage,
        'Mark the approximate position on a scaled line between rational bounds. Refine the bracketing'
        + ' decimal interval to show how a better position can be obtained.'
    ),
    ...toImplementationTodos(
        '8.NS.A.2-estimate-irrational-expressions', estimateIrrationalExpressionsBuilder, irrationalRationalBoundsPackage,
        'Use rational bounds or approximations for an irrational input, calculate a justified numerical'
        + ' estimate of the expression and report precision supported by those approximations.'
    ),
    ...toImplementationTodos(
        '8.EE.A.1-rewrite-integer-powers', rewriteIntegerPowersBuilder, integerExponentIdentitiesPackage,
        'Transform a product, quotient, or power of a power, showing the rewritten expression, exponent'
        + ' arithmetic and applicable nonzero-base conditions. Cover negative and zero exponents as well as'
        + ' positive ones across examples.'
    ),
    ...toImplementationTodos(
        '8.EE.A.2-recognize-root-two-irrational', recognizeRootTwoIrrationalBuilder, realNumberCharacterizationsPackage,
        'Ask the learner to classify √2, presented as a radical, as the positive solution of x² = 2, or'
        + ' as the diagonal of a unit square with that exact length established. Other roots may appear as'
        + ' comparison choices. Every prompt must require recognizing √2.'
    ),
    ...toImplementationTodos(
        '8.EE.A.2-represent-power-equation-solutions', representPowerEquationSolutionsBuilder, elementaryRadicalRelationsPackage,
        'Given x² = p or x³ = p over the reals with p positive and rational, write x = ±√p or x = ∛p,'
        + ' respectively. Include nonintegral p and cases whose roots remain in radical form. Show that √p'
        + ' names the principal square root.'
    ),
    ...toImplementationTodos(
        '8.EE.A.2-evaluate-perfect-power-roots', evaluatePerfectPowerRootsBuilder, elementaryRadicalRelationsPackage,
        'Read the index and evaluate the displayed radical exactly. Check by raising the result to that'
        + ' index. Include zero, the principal nonnegative square root, and signed perfect cubes, with'
        + ' small integer roots.'
    ),
    ...toImplementationTodos(
        '8.EE.A.3-estimate-one-digit-powers-of-ten', estimateOneDigitPowersOfTenBuilder, scientificMagnitudePackage,
        'Start with an unrounded quantity, pick the nearest useful one-digit coefficient and give the'
        + ' power of ten (including carry across a power-of-ten boundary). Show the coefficient and power'
        + ' in standard scientific notation.'
    ),
    ...toImplementationTodos(
        '8.EE.A.3-compare-estimated-magnitudes', compareEstimatedMagnitudesBuilder, scientificMagnitudePackage,
        'Display each one-digit estimate, divide with matched units, and use the powers of ten and'
        + ' coefficients to report approximately how many times as large one quantity is.'
    ),
    ...toImplementationTodos(
        '8.EE.A.4-scientific-addition', scientificAdditionBuilder, scientificNotationArithmeticPackage,
        'Convert any ordinary-decimal input, align exponents before adding the coefficients, and'
        + ' normalize the result to scientific notation. Both scientific/scientific and mixed inputs are'
        + ' required across samples.'
    ),
    ...toImplementationTodos(
        '8.EE.A.4-scientific-subtraction', scientificSubtractionBuilder, scientificNotationArithmeticPackage,
        'Convert any ordinary-decimal input, align exponents before subtracting the coefficients, and'
        + ' normalize the result to scientific notation. Both scientific/scientific and mixed inputs are'
        + ' required across samples.'
    ),
    ...toImplementationTodos(
        '8.EE.A.4-scientific-multiplication', scientificMultiplicationBuilder, scientificNotationArithmeticPackage,
        'Convert any ordinary-decimal input, multiply the coefficients and add exponents, and normalize'
        + ' the result to scientific notation. Both scientific/scientific and mixed inputs are required'
        + ' across samples.'
    ),
    ...toImplementationTodos(
        '8.EE.A.4-scientific-division', scientificDivisionBuilder, scientificNotationArithmeticPackage,
        'Convert any ordinary-decimal input, divide the coefficients and subtract exponents, and'
        + ' normalize the result to scientific notation. Both scientific/scientific and mixed inputs are'
        + ' required across samples.'
    ),
    ...toImplementationTodos(
        '8.EE.A.4-select-measurement-unit', selectMeasurementUnitBuilder, scientificMeasurementUnitsPackage,
        'Compare candidate units for a supplied measurement and its intended use. Select and justify a'
        + ' unit, rescale the amount consistently and give its normalized scientific notation. Include a'
        + ' contextual rate such as millimeters per year.'
    ),
    ...toImplementationTodos(
        '8.EE.A.4-interpret-calculator-notation', interpretCalculatorNotationBuilder, scientificMagnitudePackage,
        'Show a calculator-style numeric output such as 3.2E−7, require its mathematical meaning and'
        + ' equivalent scaled value, and distinguish the exponent from part of the coefficient.'
    ),
    ...toImplementationTodos(
        '8.EE.B.5-graph-proportions', graphProportionsBuilder, proportionalLinesPackage,
        'Draw and label the straight line through the origin using the given constant of proportionality'
        + ' or sufficient corresponding values. Check another point on the resulting graph. Use a'
        + ' continuous domain for a line or line segment. Include negative, positive and zero constants'
        + ' with correctly scaled axes.'
    ),
    ...toImplementationTodos(
        '8.EE.B.5-interpret-unit-rate-as-slope', interpretUnitRateAsSlopeBuilder, proportionalLinesPackage,
        'Read the signed rise and nonzero run between two distinct plotted points using the axis scales.'
        + ' Connect their quotient to the output change per input unit, including decreasing and horizontal'
        + ' lines. State what the slope means in the quantities and units shown.'
    ),
    ...toImplementationTodos(
        '8.EE.B.5-compare-proportional-representations', compareProportionalRepresentationsBuilder, crossRepresentationFunctionComparisonPackage,
        'Recover comparable unit rates from the two different formats, reconcile units and state which'
        + ' relationship is steeper or has the greater rate, or that the rates agree. The graph/equation'
        + ' speed comparison is one case.'
    ),
    ...toImplementationTodos(
        '8.EE.B.6-explain-invariant-slope', explainInvariantSlopeBuilder, slopeTriangleDerivationsPackage,
        'Show two nondegenerate slope triangles on one oblique line. From corresponding angles and sides'
        + ' derive equal signed rise/run for arbitrary point pairs. Address a horizontal line separately by'
        + ' its zero rise, and exclude zero run.'
    ),
    ...toImplementationTodos(
        '8.EE.B.6-derive-origin-line-equation', deriveOriginLineEquationBuilder, slopeTriangleDerivationsPackage,
        'Use (0,0) and a general point (x,y) to derive the rule for finding any output from x and m. For'
        + ' x≠0 obtain y=mx from the slope ratio. Verify x=0 separately and include horizontal lines.'
    ),
    ...toImplementationTodos(
        '8.EE.B.6-derive-intercept-line-equation', deriveInterceptLineEquationBuilder, slopeTriangleDerivationsPackage,
        'Starting with the vertical intercept (0,b) and a general (x,y), use rise y−b and run x to'
        + ' derive the rule y=mx+b for finding any output from its input. Verify the intercept separately.'
        + ' Include nonzero b and the b=0 specialization.'
    ),
    ...toImplementationTodos(
        '8.EE.C.7a-construct-equations-by-solution-count', constructEquationsBySolutionCountBuilder, singleVariableAffineEquationsPackage,
        'Given the desired solution class, construct an equation and check it over the stated domain.'
        + ' Vary all three outcomes. In the both-sides variant, request and exhibit an example with a'
        + ' composite expression on each side. The identity must hold for every x and the contradiction for'
        + ' none.'
    ),
    ...toImplementationTodos(
        '8.EE.C.7a-classify-by-equivalent-transformations', classifyByEquivalentTransformationsBuilder, singleVariableAffineEquationsPackage,
        'Show equivalence-preserving transformations, ending in x=a, a=a, or a=b with a≠b. Classify the'
        + ' original equation from the final statement. Include all three cases. Show the selected side'
        + ' structure in the unsimplified equation.'
    ),
    ...toImplementationTodos(
        '8.EE.C.7b-solve-rational-affine-equations', solveRationalAffineEquationsBuilder, singleVariableAffineEquationsPackage,
        'Solve the supplied equation from its original rational coefficients. Include fractional and'
        + ' negative coefficients, examples such as 3x+2=x+8 with a variable on each side, and cases'
        + ' needing both distribution and collection. Show equivalence-preserving work and check the'
        + ' result.'
    ),
    ...toImplementationTodos(
        '8.EE.C.8a-explain-simultaneous-intersection', explainSimultaneousIntersectionBuilder, planarLinearSystemsPackage,
        'Show both labeled lines and their equations. Check a point against both simultaneously and'
        + ' explain why a pair satisfying both lies on both graphs. Include unique intersections, parallel'
        + ' distinct lines and coincident lines.'
    ),
    ...toImplementationTodos(
        '8.EE.C.8b-solve-linear-systems-algebraically', solveLinearSystemsAlgebraicallyBuilder, planarLinearSystemsPackage,
        'Solve a pair of affine equations by substitution or elimination. Show equivalent work and'
        + ' verify the resulting ordered pair or correctly identify an empty or infinite joint solution'
        + ' set.'
    ),
    ...toImplementationTodos(
        '8.EE.C.8b-estimate-linear-systems-graphically', estimateLinearSystemsGraphicallyBuilder, planarLinearSystemsPackage,
        'Draw both lines from their labeled equations on common scaled axes, then estimate the'
        + ' intersection as an ordered pair to the precision allowed by the grid. Include nongrid'
        + ' intersections.'
    ),
    ...toImplementationTodos(
        '8.EE.C.8b-inspect-simple-linear-systems', inspectSimpleLinearSystemsBuilder, planarLinearSystemsPackage,
        'Infer the common solutions or lack of them directly from visible structure, such as identical'
        + ' left-hand sides with unequal constants, scalar-multiple equations, or immediately readable'
        + ' coordinates. Identify the equality or incompatibility that makes the conclusion follow in this'
        + ' case.'
    ),
    ...toImplementationTodos(
        '8.EE.C.8c-model-and-solve-linear-systems', modelAndSolveLinearSystemsBuilder, planarLinearSystemsPackage,
        'Identify the unknowns and form two equations from the data, solve simultaneously and interpret'
        + ' the outcome. Include contextual situations and coordinate problems in which each pair of points'
        + ' determines a line. Permit parallel or coincident lines.'
    ),
    ...toImplementationTodos(
        '8.F.A.1-recognize-single-output-rule', recognizeSingleOutputRuleBuilder, functionCorrespondencesPackage,
        'Classify candidate input–output rules. Check each declared input for a missing or conflicting'
        + ' output. Different inputs may share an output. Include a valid function alongside'
        + ' counterexamples.'
    ),
    ...toImplementationTodos(
        '8.F.A.1-interpret-function-graph', interpretFunctionGraphBuilder, functionCorrespondencesPackage,
        'Given a rule and labeled axes, explain why a point belongs precisely when its output agrees'
        + ' with the rule at that input. Use all pairs for a finite domain or distinguish a continuous'
        + ' graph from a few sampled points.'
    ),
    ...toImplementationTodos(
        '8.F.A.2-compare-function-properties', compareFunctionPropertiesBuilder, crossRepresentationFunctionComparisonPackage,
        'Two distinct presentations, each assigned to its own function, provide enough data to compare'
        + ' rates over a stated interval or increasing, decreasing and constant behavior. Require a'
        + ' comparison supported by both functions.'
    ),
    ...toImplementationTodos(
        '8.F.A.3-interpret-affine-line', interpretAffineLineBuilder, functionGraphsAndShapePackage,
        'Connect the rule to its straight line by explaining a fixed output change for equal input'
        + ' steps. Include horizontal lines, negative rates and a nonzero constant term.'
    ),
    ...toImplementationTodos(
        '8.F.A.3-give-nonlinear-example', giveNonlinearExampleBuilder, functionGraphsAndShapePackage,
        'Ask for an example and evidence of nonlinearity. A rule or finite function gives one output per'
        + ' input and at least three noncollinear graph points, with unequal secant slopes on the two'
        + ' intervals. A square’s area versus side length is one possible example. Accept different valid'
        + ' functions.'
    ),
    ...toImplementationTodos(
        '8.F.B.4-construct-linear-model', constructLinearModelBuilder, affineQuantityModelsPackage,
        'Given two contextual quantities and their dependence, name the variables and write the equation'
        + ' with the correct rate and starting amount. Use a distinct signed-affine draw profile with'
        + ' compatible domain, axis, guard and situation wording for increasing, decreasing and constant'
        + ' cases, including a negative intercept where meaningful.'
    ),
    ...toImplementationTodos(
        '8.F.B.4-determine-rate-and-initial-value', determineRateAndInitialValueBuilder, affineQuantityModelsPackage,
        'Request m and b in y = mx + b. From two values, compute m using differences and recover b even'
        + ' when x = 0 is absent. From a description, use its quantitative constraints. Show that b gives'
        + ' the output at zero.'
    ),
    ...toImplementationTodos(
        '8.F.B.4-interpret-rate-and-initial-value', interpretRateAndInitialValueBuilder, affineQuantityModelsPackage,
        'A situation, a named affine model and its chosen display support a statement of change per'
        + ' input unit and the contextual meaning and units of the output at zero. Locate both meanings in'
        + ' the displayed graph or table.'
    ),
    ...toImplementationTodos(
        '8.F.B.5-describe-qualitative-graph', describeQualitativeGraphBuilder, functionGraphsAndShapePackage,
        'Read ordered intervals from the graph and explain where values rise, fall or remain fixed, and'
        + ' where constant or changing steepness makes the graph straight or curved.'
    ),
    ...toImplementationTodos(
        '8.F.B.5-sketch-described-graph', sketchDescribedGraphBuilder, functionGraphsAndShapePackage,
        'Given interval-by-interval wording, draw a compatible function on axes with the requested'
        + ' direction and straight or curved portions. Accept multiple valid sketches.'
    ),
    ...toImplementationTodos(
        '8.G.A.1a-verify-line-images', verifyLineImagesBuilder, planeTransformationTasksPackage,
        'Transform several marked points of a line in repeated trials. Use the resulting points and'
        + ' bidirectional line markings to test whether the image remains straight and extends in both'
        + ' directions. State what the trials support.'
    ),
    ...toImplementationTodos(
        '8.G.A.1a-verify-segment-length', verifySegmentLengthBuilder, planeTransformationTasksPackage,
        'Mark corresponding endpoints and record each original and image length on the supplied scale'
        + ' across trials. Use the measurements to evaluate the preservation claim.'
    ),
    ...toImplementationTodos(
        '8.G.A.1b-verify-angle-measure', verifyAngleMeasureBuilder, planeTransformationTasksPackage,
        'Compare the corresponding rays and measure the original and image angles in degrees in several'
        + ' trials. Record findings and use them to test the claim.'
    ),
    ...toImplementationTodos(
        '8.G.A.1c-verify-parallel-images', verifyParallelImagesBuilder, planeTransformationTasksPackage,
        'Construct or inspect trials with two distinct parallel lines and their images. Test the image'
        + ' pair for parallelism with a transversal, a grid or a straightedge, and report the evidence.'
    ),
    ...toImplementationTodos(
        '8.G.A.2-interpret-congruence-criterion', interpretCongruenceCriterionBuilder, planeTransformationTasksPackage,
        'Read a sequence of labeled before, intermediate and after figures. Explain how the labeled'
        + ' steps superpose corresponding points and preserve lengths and angles. In the combined case'
        + ' identify the intermediate figure after each motion.'
    ),
    ...toImplementationTodos(
        '8.G.A.2-describe-congruence-sequence', describeCongruenceSequenceBuilder, planeTransformationTasksPackage,
        'Given corresponding labeled figures, describe an ordered witness using the specified motion'
        + ' types. Give each required center, turn, axis or vector so that another learner can reproduce'
        + ' the endpoint. Accept any valid permitted sequence.'
    ),
    ...toImplementationTodos(
        '8.G.A.3-describe-coordinate-effects', describeCoordinateEffectsBuilder, planeTransformationTasksPackage,
        'Show axes, a figure with labeled vertices and a specified center/factor, vector, center/turn or'
        + ' mirror line. Have the learner describe the coordinate changes and verify them on corresponding'
        + ' vertices.'
    ),
    ...toImplementationTodos(
        '8.G.A.4-interpret-similarity-criterion', interpretSimilarityCriterionBuilder, planeTransformationTasksPackage,
        'Use labeled stages, equal corresponding angles and proportional corresponding lengths to'
        + ' justify similarity. Derive the nonunit factor from corresponding sides and identify it in the'
        + ' dilation. Include enlargements and reductions.'
    ),
    ...toImplementationTodos(
        '8.G.A.4-describe-similarity-sequence', describeSimilaritySequenceBuilder, planeTransformationTasksPackage,
        'Use corresponding points to write a reproducible mapping. Supply centers, scale factors,'
        + ' directions, axes and turns as applicable. Determine the nonunit scale factor from corresponding'
        + ' sides. State the available motion types and accept any valid sequence using them. Include'
        + ' enlargements and reductions.'
    ),
    ...toImplementationTodos(
        '8.G.A.5-establish-triangle-angle-sum', establishTriangleAngleSumBuilder, planeAngleArgumentsPackage,
        'Use a parallel construction, or three copies of a general triangle, to match the interior'
        + ' angles to adjacent angles on a straight line. Explain why their sum is 180°.'
    ),
    ...toImplementationTodos(
        '8.G.A.5-establish-exterior-angle', establishExteriorAngleBuilder, planeAngleArgumentsPackage,
        'Extend one side and identify the exterior angle and both remote interior angles. Justify their'
        + ' equality in sum from the straight angle and interior-angle sum.'
    ),
    ...toImplementationTodos(
        '8.G.A.5-establish-transversal-angles', establishTransversalAnglesBuilder, planeAngleArgumentsPackage,
        'Use a marked parallel pair, a transversal and selected corresponding, alternate interior or'
        + ' same-side interior angle pairs. Give a reason for equality or supplementary measure for the'
        + ' indicated pair.'
    ),
    ...toImplementationTodos(
        '8.G.A.5-establish-aa-similarity', establishAaSimilarityBuilder, planeAngleArgumentsPackage,
        'Mark two corresponding angle pairs on differently sized triangles. Give a valid general'
        + ' argument, such as aligning corresponding sides by a dilation and using angle agreement to'
        + ' superpose the triangles.'
    ),
    ...toImplementationTodos(
        '8.G.B.6-explain-pythagorean-proof', explainPythagoreanProofBuilder, pythagoreanProofsPackage,
        'Explain the equal-area rearrangement of four congruent general right triangles inside two'
        + ' squares. Identify the leftover areas and justify a² + b² = c² using arbitrary positive leg'
        + ' lengths.'
    ),
    ...toImplementationTodos(
        '8.G.B.6-explain-pythagorean-converse', explainPythagoreanConverseBuilder, pythagoreanProofsPackage,
        'Start with a triangle whose sides satisfy the equation. Construct a right triangle on the two'
        + ' shorter lengths, apply the forward theorem, and explain why SSS congruence transfers its right'
        + ' angle to the given triangle.'
    ),
    ...toImplementationTodos(
        '8.G.B.7-find-missing-side', findMissingSideBuilder, pythagoreanLengthProblemsPackage,
        'Identify the right triangle in the plane or inside a spatial configuration. Show the square–sum'
        + ' or square–difference, take the positive root and interpret its units. In story views'
        + ' indispensable lengths or the sought quantity come from the narrative.'
    ),
    ...toImplementationTodos(
        '8.G.B.8-find-coordinate-distance', findCoordinateDistanceBuilder, pythagoreanLengthProblemsPackage,
        'Locate distinct endpoints with both coordinate differences nonzero. Use the perpendicular'
        + ' coordinate displacements as triangle legs and obtain the straight-line distance from their'
        + ' squares. Include exact irrational distances where appropriate.'
    ),
    ...toImplementationTodos(
        '8.G.C.9-recall-solid-volume-formulas', recallSolidVolumeFormulasBuilder, curvedSolidVolumeFormulasPackage,
        'Name the pictured solid and write its volume equation from memory. Label the radius and, where'
        + ' applicable, the perpendicular height. Distinguish πr²h/3, πr²h and 4πr³/3.'
    ),
    ...toImplementationTodos(
        '8.G.C.9-use-solid-volume-formulas', useSolidVolumeFormulasBuilder, curvedSolidVolumeFormulasPackage,
        'Identify the solid, recover radius from diameter when needed, substitute into the correct'
        + ' formula and solve for volume or a missing measurement. Distinguish length units from cubic'
        + ' units. In story views key data or goals occur only in the narrative.'
    ),
    ...toImplementationTodos(
        '8.SP.A.1-construct-bivariate-scatter-plot', constructBivariateScatterPlotBuilder, bivariateMeasurementModelsPackage,
        'Each observational unit supplies two measurements with labeled units. Plot their paired'
        + ' coordinates on appropriate axes, preserving the pairing and any repeated observed points.'
    ),
    ...toImplementationTodos(
        '8.SP.A.2-recognize-linear-model-applicability', recognizeLinearModelApplicabilityBuilder, bivariateMeasurementModelsPackage,
        'Contrast scatter plots with an approximately straight trend and a curved or patternless cloud.'
        + ' Ask where a straight-line model is reasonable and what in the points supports the choice.'
    ),
    ...toImplementationTodos(
        '8.SP.A.2-fit-informal-line', fitInformalLineBuilder, bivariateMeasurementModelsPackage,
        'Choose two well-separated positions for a line that follows the central trend, then draw it'
        + ' across the observed range. Use the surrounding point cloud to justify the placement. Several'
        + ' lines can fit the data reasonably well.'
    ),
    ...toImplementationTodos(
        '8.SP.A.2-assess-informal-line-fit', assessInformalLineFitBuilder, bivariateMeasurementModelsPackage,
        'Judge how well the line predicts the data from visible vertical observed-minus-predicted gaps'
        + ' at matching input values, including their pattern and typical size. No numerical fitting'
        + ' criterion is needed.'
    ),
    ...toImplementationTodos(
        '8.SP.A.3-solve-with-linear-statistical-model', solveWithLinearStatisticalModelBuilder, bivariateMeasurementModelsPackage,
        'A given linear model belongs to measured data with variation. Substitute the stated measurement'
        + ' and report the requested modeled quantity with units as an estimate.'
    ),
    ...toImplementationTodos(
        '8.SP.A.3-interpret-statistical-model-parameters', interpretStatisticalModelParametersBuilder, bivariateMeasurementModelsPackage,
        'Explain the change in predicted response per input unit and the modeled response at zero in the'
        + ' named measurement units. Give both quantities and their units in the question. Select'
        + ' situations where zero has a meaningful interpretation, or qualify extrapolation. Distinguish'
        + ' modeled predictions from exact observations or causal effects.'
    ),
    ...toImplementationTodos(
        '8.SP.A.4-construct-two-way-table', constructTwoWayTableBuilder, bivariateCategoricalTablesPackage,
        'Construct the labeled row and column categories, assign each paired observation to their'
        + ' intersection, and display joint counts or shares of all subjects. Include meaningful row and'
        + ' column totals.'
    ),
    ...toImplementationTodos(
        '8.SP.A.4-interpret-two-way-table', interpretTwoWayTableBuilder, bivariateCategoricalTablesPackage,
        'Explain in context who is counted by a joint cell or margin. For proportions, name the'
        + ' denominator and explain the corresponding share of subjects.'
    ),
    ...toImplementationTodos(
        '8.SP.A.4-assess-conditional-association', assessConditionalAssociationBuilder, bivariateCategoricalTablesPackage,
        'Compare at least two within-group proportions with the correct row or column denominators.'
        + ' Interpret their difference or similarity as evidence about association. Vary orientation and'
        + ' include data consistent with no association.'
    )
];

export const ontologyTodos: OntologyTodo[] = [
    toOntologyTodo(
        '8.SP.A.1', 'Interpret patterns of association in a scatter plot', qualitativeBivariateAssociationPackage,
        'Place QualitativeBivariateAssociation under BivariateStatistics. Ask the learner to describe the direction,'
        + ' linear or nonlinear form, clusters and outliers in paired measurements, including weak or absent patterns.'
    )
];

export const beyondScope: BeyondScopeEntry[] = [];
export const equivalentTargets: TargetEquivalence[] = [];
