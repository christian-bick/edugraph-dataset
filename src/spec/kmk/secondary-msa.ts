import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {
    defineImplementationPackage, defineOntologyPackage, toImplementationTodos, toOntologyTodo, toTargets
} from '../../lib/dataset-permutation-builder.ts';
import type {
    BeyondScopeEntry, CompetencyTarget, ImplementationTodo, OntologyTodo, TargetEquivalence
} from '../../types/ml-engine.ts';
import * as shared from './_builders.ts';
import * as packages from './_packages.ts';

// Mittlerer Schulabschluss (2022), mathematics content. The local builders capture new or broader
// tasks. Each shared factory creates a fresh builder under the corresponding MSA source ID.

// Number and operations

// 1.2 — Real numbers, decimal expansions and rational bounds
const classifyIrrationals = new DatasetPermutationBuilder()
    .addLabels([Area.RationalNumberCharacterization, Scope.IrrationalNumbers, Ability.ConceptClassification]);
const explainRefinement = new DatasetPermutationBuilder()
    .addLabels([Area.DecimalNotation, Scope.RealNumbers, Ability.ConceptGeneralization]);
const locateIrrationals = new DatasetPermutationBuilder()
    .addLabels([Area.NumericApproximation, Scope.IrrationalNumbers, Scope.Numberline, Ability.VisualArticulation]);
const orderIrrationals = new DatasetPermutationBuilder()
    .addLabels([Area.NumericApproximation, Area.NumericInequality, Scope.IrrationalNumbers, Ability.ProcedureExecution])
    .applyLabelVariants([[Scope.Less], [Scope.Greater]]);

// 1.7 — A counterexample to closure under square roots
const needIrrationals = new DatasetPermutationBuilder()
    .addLabels([
        Area.OperationClosure, Area.NumberSystemRelations, Area.Root, Scope.IrrationalNumbers,
        Scope.DisproofByCounterexample, Ability.DeductiveReasoning, Ability.TextualArticulation
    ]);

// 1.17 — Choose, trace and evaluate algorithms
const evaluateDecimalMethod = new DatasetPermutationBuilder()
    .addLabels([Scope.Base10, Scope.DecimalNumbers, Ability.CorrectnessEvaluation, Ability.TextualArticulation])
    .applyLabelVariants([
        [Area.AdditionStandardAlgorithm], [Area.SubtractionStandardAlgorithm],
        [Area.MultiplicationStandardAlgorithm], [Area.DivisionStandardAlgorithm]
    ]);
const powerOrRootMethod = () => new DatasetPermutationBuilder()
    .addLabels([Area.Iteration])
    .applyLabelVariants([
        [Area.Exponentiation, Scope.PositiveExponent, Scope.IntegerExponent],
        [Area.Root, Area.NumericApproximation, Scope.IrrationalNumbers]
    ]);
const choosePowerRootMethod = powerOrRootMethod()
    .addLabels([Ability.ProcedureApplicability, Ability.TextualArticulation]);
const tracePowerRootMethod = powerOrRootMethod()
    .addLabels([Ability.ProcedureExecution]);
const evaluatePowerRootMethod = powerOrRootMethod()
    .addLabels([Ability.CorrectnessEvaluation, Ability.TextualArticulation]);

// 1.18 — Implement the recurrence using cell references
const implementRootIteration = new DatasetPermutationBuilder()
    .addLabels([
        Area.Root, Area.Iteration, Area.NumericApproximation, Scope.IrrationalNumbers, Scope.Spreadsheet,
        Ability.Formalization, Ability.ProcedureExecution
    ]);

// 1.19 — Systematic counting and mutual encounters
const countArrangements = new DatasetPermutationBuilder()
    .addLabels([Ability.ProcedureIdentification, Ability.ProcedureExecution])
    .applyLabelVariants([
        [Area.OrderedSelectionWithoutRepetition], [Area.PermutationCounting], [Area.BinomialCoefficient]
    ]);
const countPairs = new DatasetPermutationBuilder()
    .addLabels([
        Area.DoubleCounting, Area.DivisionCountingPrinciple, Ability.ProcedureExecution, Ability.TextualArticulation
    ]);

// 1.20 — Continue a sequence from an arbitrary starting value
const continueFromVariable = new DatasetPermutationBuilder()
    .addLabels([
        Area.GeneralizedVariable, Area.PatternGeneration, Scope.SymbolicAlgebraicRepresentation,
        Ability.Formalization, Ability.ProcedureExecution
    ])
    .applyLabelVariants([[Area.ArithmeticSequence], [Area.GeometricSequence]]);

// Quantities and measurement

// 2.5 — Cone and sphere measures, including solids joined at a common face
const solidVolume = new DatasetPermutationBuilder()
    .addLabels([Area.Equation, Area.VolumeCalculation, Ability.ProcedureExecution])
    .applyLabelVariants([[Area.Pyramid], [Area.Cylinder, Area.Pi], [Area.Cone, Area.Pi], [Area.Sphere, Area.Pi]])
    .applyLabelVariants(shared.withOrWithoutContext);
const mixedSolids = [
    [Area.RectangularPrism, Area.Pyramid],
    [Area.RectangularPrism, Area.RightCircularCylinder, Area.Pi],
    [Area.RightCircularCylinder, Area.RightCircularCone, Area.Pi],
    // The two hemispherical end caps together contribute one sphere.
    [Area.RightCircularCylinder, Area.Sphere, Area.Pi]
];
const mixedVolume = new DatasetPermutationBuilder()
    .addLabels([
        Area.VolumeCalculation, Area.ShapeDecomposition, Area.Addition, Ability.ProcedureExecution,
        Ability.VisualDecomposition
    ])
    .applyLabelVariants(mixedSolids);
const mixedSurface = new DatasetPermutationBuilder()
    .addLabels([
        Area.SurfaceAreaCalculation, Area.ShapeDecomposition, Area.Addition, Ability.ProcedureExecution,
        Ability.VisualDecomposition
    ])
    .applyLabelVariants(mixedSolids);
const measureSolidDigitally = new DatasetPermutationBuilder()
    .addLabels([Scope.DigitalGeometryTool, Ability.ProcedureComposition, Ability.ProcedureExecution])
    .applyLabelVariants([[Area.VolumeCalculation], [Area.SurfaceAreaCalculation]])
    .applyLabelVariants([[Area.Prism], [Area.Pyramid], [Area.Cylinder], [Area.Cone], [Area.Sphere]]);
const roundSurface = new DatasetPermutationBuilder()
    .addLabels([Area.Equation, Area.SurfaceAreaCalculation, Area.Pi, Ability.ProcedureExecution])
    .applyLabelVariants([[Area.RightCircularCone], [Area.Sphere]]);

// 2.7 and 4.7 — The same right-triangle calculations serve both requirements.
const sideRatios = [[Area.Sine], [Area.Cosine], [Area.Tangent]];
const triangleMeasures = [[Area.LengthCalculation], [Area.AngleCalculation]];
const digitalMeasure = () => new DatasetPermutationBuilder()
    .addLabels([Scope.DigitalGeometryTool, Ability.ProcedureComposition, Ability.ProcedureExecution])
    .applyLabelVariants([
        [Area.LengthCalculation, Area.PythagoreanTheorem],
        ...triangleMeasures.map(measure => [...measure, Area.SimilarityRelation]),
        ...sideRatios.flatMap(ratio => triangleMeasures.map(measure => [...measure, Area.RightTriangle, ...ratio]))
    ]);
const ratioMeasure = () => new DatasetPermutationBuilder()
    .addLabels([Area.RightTriangle, Ability.ProcedureIdentification, Ability.ProcedureExecution])
    .applyLabelVariants(sideRatios)
    .applyLabelVariants(triangleMeasures);
const appliedTrigonometry = () => new DatasetPermutationBuilder()
    .addLabels([Area.RightTriangle, Area.PythagoreanTheorem, Ability.ProcedureExecution, Ability.TextualReception])
    .applyLabelVariants(sideRatios);

// Patterns and functions

// 3.2 — Interpret, model and expand products of related quantities
const interpretGroup = new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicExpression, Area.Subexpression, Scope.SymbolicAlgebraicRepresentation,
        Scope.VerbalAlgebraicRepresentation, Ability.Interpretation, Ability.TextualReception
    ]);
const modelGroupedProduct = new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicExpression, Area.AlgebraicModeling, Area.QuadraticExpressionDependence, Area.Subexpression,
        Scope.SymbolicAlgebraicRepresentation, Scope.VerbalAlgebraicRepresentation,
        Ability.Formalization, Ability.TextualReception
    ]);
const rewriteGroupedProduct = new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicExpression, Area.QuadraticExpressionDependence, Area.QuadraticRewriting,
        Scope.SymbolicAlgebraicRepresentation, Scope.VerbalAlgebraicRepresentation,
        Ability.ProcedureExecution, Ability.TextualReception
    ]);

// 3.5 — Recognize a function and move between a quadratic rule and its graph or table
const testFunction = new DatasetPermutationBuilder()
    .addLabels([Area.NumericFunction, Ability.ConceptClassification]);
const graphingOptions = [[], [Scope.DigitalGraphingTool]];
const plotQuadratic = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Area.QuadraticExpressionDependence, Area.FunctionExtrema, Area.FunctionValueAtZero,
        Area.FunctionZeros, Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation,
        Scope.SymbolicAlgebraicRepresentation, Ability.VisualArticulation
    ])
    .applyLabelVariants(graphingOptions);
const findQuadraticRule = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Area.QuadraticExpressionDependence, Area.FunctionExtrema,
        Scope.SymbolicAlgebraicRepresentation, Ability.Formalization, Ability.VisualReception
    ])
    .applyLabelVariants([
        [Scope.TabularAlgebraicRepresentation],
        [Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation]
    ]);

// 3.6 — Compare linear relationships across distinct representations, then contrast rates of change
const linearRepresentations = [
    Scope.GraphicalAlgebraicRepresentation, Scope.SymbolicAlgebraicRepresentation,
    Scope.TabularAlgebraicRepresentation, Scope.VerbalAlgebraicRepresentation
];
const compareLinear = new DatasetPermutationBuilder()
    .addLabels([Area.NumericFunction, Ability.Interpretation])
    .applyLabelVariants([[Area.AverageRateOfChange], [Area.FunctionMonotonicity]])
    .applyLabelVariants(linearRepresentations.flatMap((first, index) =>
        linearRepresentations.slice(index + 1).map(second => [first, second])
    ));
const compareChangingRates = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Area.AffineExpressionDependence, Area.AverageRateOfChange,
        Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Scope.TabularAlgebraicRepresentation,
        Ability.Interpretation, Ability.TextualArticulation
    ])
    .applyLabelVariants([[Area.QuadraticExpressionDependence], [Area.InverseProportionalDependence]])
    .applyLabelVariants(graphingOptions);

// 3.8 — Algebraic solutions, graphical intersections, systematic trials and method selection
const equationSides = [[Scope.ExpressionOnOneSide], [Scope.ExpressionOnBothSides]];
const transformEquation = new DatasetPermutationBuilder()
    .addLabels([
        Area.EquationSolving, Area.AffineExpressionDependence, Scope.RationalNumbers, Scope.SingleVariable,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants(equationSides)
    .applyLabelVariants([[], [Area.CollectingLinearTerms]])
    .applyLabelVariants([[], [Area.DistributingLinearCombinations]]);
const solveQuadratic = new DatasetPermutationBuilder()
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
const transformSystem = new DatasetPermutationBuilder()
    .addLabels([
        Area.LinearSystemSolutionSet, Area.SystemOfEquations, Area.SystemSolving,
        Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution
    ])
    .applyLabelVariants([[Area.SystemSubstitution], [Area.SystemElimination]]);
const plotSystem = new DatasetPermutationBuilder()
    .addLabels([
        Area.IntersectionRelation, Area.LineGraphing, Area.LinearSystemSolutionSet, Area.NumericApproximation,
        Area.SystemOfEquations, Scope.CartesianCoordinateSystem, Ability.VisualArticulation
    ]);
const trialOptions = [[], [Scope.Spreadsheet]];
const trialQuadratic = new DatasetPermutationBuilder()
    .addLabels([
        Area.EquationSolving, Area.NumericSubstitution, Area.QuadraticExpressionDependence, Area.RelationSatisfaction,
        Scope.SingleVariable, Scope.TabularAlgebraicRepresentation, Ability.ProcedureExecution
    ])
    .applyLabelVariants(trialOptions);
const plotQuadraticEquation = new DatasetPermutationBuilder()
    .addLabels([
        Area.EquationSolving, Area.IntersectionRelation, Area.NumericFunction, Area.QuadraticExpressionDependence,
        Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Scope.SingleVariable,
        Ability.ProcedureExecution, Ability.VisualArticulation
    ])
    .applyLabelVariants(graphingOptions);
const trialSystem = new DatasetPermutationBuilder()
    .addLabels([
        Area.LinearSystemSolutionSet, Area.NumericSubstitution, Area.RelationSatisfaction, Area.SystemOfEquations,
        Area.SystemSolving, Scope.TabularAlgebraicRepresentation, Ability.ProcedureExecution
    ])
    .applyLabelVariants(trialOptions);
const compareQuadraticMethods = new DatasetPermutationBuilder()
    .addLabels([
        Area.EquationSolving, Area.QuadraticExpressionDependence, Scope.SingleVariable,
        Ability.ProcedureApplicability, Ability.TextualArticulation
    ]);
const compareSystemMethods = new DatasetPermutationBuilder()
    .addLabels([
        Area.LinearSystemSolutionSet, Area.SystemOfEquations, Area.SystemSolving,
        Ability.ProcedureApplicability, Ability.TextualArticulation
    ]);

// 3.9 — Decide existence and number of solutions
const countLinear = new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.ConstraintTransformationLogic, Area.EquationSolving, Area.SolutionSet,
        Scope.SingleVariable, Ability.ConceptClassification, Ability.ProcedureExecution
    ])
    .applyLabelVariants(equationSides);
const classifySystem = new DatasetPermutationBuilder()
    .addLabels([
        Area.LinearSystemSolutionSet, Area.SystemOfEquations, Scope.SymbolicAlgebraicRepresentation,
        Ability.LogicalInference
    ]);
const countQuadratic = new DatasetPermutationBuilder()
    .addLabels([
        Area.QuadraticExpressionDependence, Area.QuadraticFormula, Area.SolutionSet, Scope.RealNumbers,
        Scope.SingleVariable, Ability.ConceptClassification, Ability.TextualArticulation
    ]);

// 3.10 — Interpret zeros and vertices and connect them across representations
const identifyZeros = new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicFactorization, Area.FunctionZeros, Area.QuadraticExpressionDependence,
        Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution, Ability.ResultInterpretation,
        Ability.TextualReception
    ]);
const locateVertex = new DatasetPermutationBuilder()
    .addLabels([
        Area.CompletingSquare, Area.FunctionExtrema, Area.FunctionSymmetry, Area.QuadraticExpressionDependence,
        Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution, Ability.ResultInterpretation,
        Ability.TextualReception
    ]);
const connectFeatures = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Area.QuadraticExpressionDependence, Scope.CartesianCoordinateSystem,
        Scope.GraphicalAlgebraicRepresentation, Scope.SymbolicAlgebraicRepresentation,
        Scope.TabularAlgebraicRepresentation, Ability.Interpretation, Ability.VisualReception
    ])
    .applyLabelVariants([[Area.FunctionZeros], [Area.FunctionExtrema]]);

// 3.11 — Model quantities, solve for inputs and investigate the model digitally
const functionFamilies = [
    [Area.AffineExpressionDependence], [Area.QuadraticExpressionDependence], [Area.ExponentialExpressionDependence]
];
const formModel = new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicModeling, Area.DependentVariable, Area.Equation, Area.IndependentVariable, Area.NumericFunction,
        Ability.Formalization, Ability.TextualReception
    ])
    .applyLabelVariants(functionFamilies);
const solveModel = new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicModeling, Area.Equation, Area.EquationSolving, Scope.SingleVariable, Ability.Formalization,
        Ability.ProcedureExecution, Ability.ResultInterpretation, Ability.TextualReception
    ])
    .applyLabelVariants([[Area.QuadraticExpressionDependence], [Area.ExponentialExpressionDependence]]);
const investigateModel = new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicModeling, Area.NumericFunction, Scope.CartesianCoordinateSystem, Scope.DigitalGraphingTool,
        Scope.GraphicalAlgebraicRepresentation, Ability.Formalization, Ability.ResultInterpretation,
        Ability.TextualReception
    ])
    .applyLabelVariants(functionFamilies);

// 3.12 — Model periodic motion with a sin(bx) starting at equilibrium
const modelPeriodic = new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicModeling, Area.FunctionPeriodicity, Area.OscillationParameters, Area.Sine,
        Scope.CartesianCoordinateSystem, Scope.DigitalGraphingTool, Scope.GraphicalAlgebraicRepresentation,
        Scope.RadianScale, Ability.Formalization, Ability.ResultInterpretation
    ]);

// 3.13 — Interpret the average rate over an interval and compare successive intervals
const interpretInterval = new DatasetPermutationBuilder()
    .addLabels([Area.AverageRateOfChange, Area.NumericFunction, Ability.ResultInterpretation, Ability.TextualReception])
    .applyLabelVariants([[Scope.SymbolicAlgebraicRepresentation], [Scope.TabularAlgebraicRepresentation]]);
const describeChangingRate = new DatasetPermutationBuilder()
    .addLabels([
        Area.AverageRateOfChange, Area.NumericFunction, Area.QuadraticExpressionDependence,
        Scope.Spreadsheet, Scope.TabularAlgebraicRepresentation,
        Ability.Interpretation, Ability.ProcedureExecution, Ability.TextualArticulation
    ]);

// 3.14 — Invent a situation consistent with a given nonlinear law and domain
const inventNonlinearSituation = new DatasetPermutationBuilder()
    .addLabels([
        Area.FunctionDomain, Area.NumericFunction, Scope.SymbolicAlgebraicRepresentation,
        Scope.VerbalAlgebraicRepresentation, Ability.ConceptSpecification, Ability.TextualArticulation
    ])
    .applyLabelVariants([
        [Area.FunctionExtrema, Area.QuadraticExpressionDependence],
        [Area.ExponentialExpressionDependence],
        [Area.InverseProportionalDependence]
    ]);

// Space and shape

// 4.6 — Similarity, congruence, symmetry and relative position
const similar = new DatasetPermutationBuilder()
    .addLabels([
        Area.GeometricTransformations, Area.SimilarityRelation, Scope.TwoDimensional,
        Ability.ConceptClassification, Ability.SpatialInterpretation
    ]);
const rigidMotionSequences = [
    [Area.Rotation], [Area.Reflection], [Area.Translation], [Area.Reflection, Area.Rotation, Area.Translation]
];
const describeSimilarity = new DatasetPermutationBuilder()
    .addLabels([
        Area.Dilation, Area.SimilarityRelation, Scope.TwoDimensional, Ability.SpatialGeneration,
        Ability.TextualArticulation
    ])
    .applyLabelVariants([[], ...rigidMotionSequences]);
const justifyCongruence = new DatasetPermutationBuilder()
    .addLabels([
        Area.CongruenceRelation, Scope.TwoDimensional, Ability.SpatialInterpretation, Ability.TextualArticulation
    ])
    .applyLabelVariants(rigidMotionSequences);
const justifySimilarity = new DatasetPermutationBuilder()
    .addLabels([
        Area.Dilation, Area.SimilarityRelation, Scope.TwoDimensional, Ability.SpatialInterpretation,
        Ability.TextualArticulation
    ])
    .applyLabelVariants([[], ...rigidMotionSequences]);
const justifySymmetry = new DatasetPermutationBuilder()
    .addLabels([Area.SymmetryRelation, Ability.DeductiveReasoning, Ability.TextualArticulation])
    .applyLabelVariants([[Area.Reflection], [Area.Rotation]]);
const justifyPosition = new DatasetPermutationBuilder()
    .addLabels([Area.Line, Ability.DeductiveReasoning, Ability.TextualArticulation])
    .applyLabelVariants([
        [Area.ParallelismRelation, Area.ParallelTransversalAngleTheorem],
        [Area.PerpendicularityRelation, Area.RightAngle]
    ]);
const contextDecisions = new DatasetPermutationBuilder()
    .addLabels([
        Area.GeometricIdealization, Ability.TextualReception, Ability.DeductiveReasoning, Ability.TextualArticulation
    ])
    .applyLabelVariants([
        [Area.SymmetryRelation], [Area.CongruenceRelation], [Area.SimilarityRelation],
        [Area.ParallelismRelation], [Area.PerpendicularityRelation]
    ]);

// 4.7 — Constructions, angle calculations and proofs
const constructionTools = [[Scope.Straightedge, Scope.Compass], [Scope.DigitalGeometryTool]];
const constructTangent = new DatasetPermutationBuilder()
    .addLabels([
        Area.DiameterAngleTheorem, Area.LocusIntersectionConstruction, Area.StraightedgeAndCompassConstruction,
        Area.TangentRadiusRelation, Ability.ProcedureExecution, Ability.VisualArticulation
    ])
    .applyLabelVariants(constructionTools);
const constructRatio = new DatasetPermutationBuilder()
    .addLabels([
        Area.RightTriangle, Ability.SpatialGeneration, Ability.VisualArticulation, Ability.ProcedureUnderstanding
    ])
    .applyLabelVariants(sideRatios)
    .applyLabelVariants(constructionTools);
const explainThales = new DatasetPermutationBuilder()
    .addLabels([Area.DiameterAngleTheorem, Ability.SpatialInterpretation, Ability.TextualArticulation]);
const thalesAngle = new DatasetPermutationBuilder()
    .addLabels([
        Area.DiameterAngleTheorem, Area.TriangleAngleSum, Area.AngleCalculation, Scope.DegreeScale,
        Ability.ProcedureExecution
    ]);
const pythagoreanConverse = new DatasetPermutationBuilder()
    .addLabels([
        Area.PythagoreanTheorem, Area.SSSTriangleCongruence, Ability.DeductiveReasoning, Ability.TextualArticulation
    ]);
const directProof = () => new DatasetPermutationBuilder()
    .addLabels([Scope.DirectProof, Ability.DeductiveReasoning, Ability.TextualArticulation]);
const provePythagoras = directProof()
    .addLabels([Area.PythagoreanTheorem, Area.AATriangleSimilarity]);
const proveWithSimilarity = directProof()
    .addLabels([Ability.ProcedureIdentification])
    .applyLabelVariants([[Area.AATriangleSimilarity], [Area.SASTriangleSimilarity], [Area.SSSTriangleSimilarity]]);
const justifyRatios = new DatasetPermutationBuilder()
    .addLabels([Area.AATriangleSimilarity, Area.RightTriangle, Ability.DeductiveReasoning, Ability.TextualArticulation])
    .applyLabelVariants(sideRatios);
const proveWithThales = directProof()
    .addLabels([Area.DiameterAngleTheorem, Area.TangentRadiusRelation])
    .applyLabelVariants([[], [Scope.DigitalGeometryTool]]);
const proveWithRatios = directProof()
    .addLabels([Area.RightTriangle, Area.Sine, Area.Cosine, Area.Tangent]);

// 4.9 — Existence and uniqueness of constructions
const triangleSolutions = new DatasetPermutationBuilder()
    .addLabels([
        Area.CongruenceRelation, Area.SolutionSet, Area.Triangle, Scope.ProvidedMeasurement,
        Ability.ConceptClassification
    ])
    .applyLabelVariants([
        [Area.SSSTriangleCongruence, Area.TriangleInequality], [Area.TriangleAngleSum],
        [Area.SASTriangleCongruence], [Area.ASATriangleCongruence],
        [Area.ASATriangleCongruence, Area.TriangleAngleSum], [Area.IntersectionRelation]
    ]);
const locusSolutions = new DatasetPermutationBuilder()
    .addLabels([
        Area.LocusIntersectionConstruction, Area.IntersectionRelation, Area.SolutionSet, Area.Circle,
        Ability.DeductiveReasoning, Ability.TextualArticulation
    ])
    .applyLabelVariants([[Area.Line], []]);

// Data and chance

// 5.2 — Score completed trials using the specified stopping rule
const compoundSimulation = new DatasetPermutationBuilder()
    .addLabels([
        Area.MonteCarloEstimation, Area.RelativeFrequency, Area.SamplingSimulation, Scope.SimulationEvidence,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([
        [Scope.CombinedEventConditions, Scope.FixedLengthJointTrial],
        [Scope.SingleEventCondition, Scope.OutcomeDependentStoppingTrial]
    ]);

// 5.3 — Assess sample eligibility and design a collection protocol
const chooseSamplingFrame = new DatasetPermutationBuilder()
    .addLabels([Area.SamplingBias, Area.SamplingDesign, Area.StatisticalPopulation, Ability.ProcedureApplicability]);
const designStudy = new DatasetPermutationBuilder()
    .addLabels([
        Area.SamplingDesign, Area.StatisticalQuestion, Area.StatisticalVariable,
        Ability.ProcedureComposition, Ability.TextualArticulation
    ]);

// 5.5 — Calculate and interpret both quartiles
const quartiles = new DatasetPermutationBuilder()
    .addLabels([Area.Quartile, Ability.ProcedureExecution, Ability.Interpretation]);

// 5.6 — Construct, interpret and justify displays
const distributionDisplays = [
    [Area.FrequencyDistribution, Scope.Histogram],
    [Area.Median, Area.Quartile, Scope.BoxPlot]
];
const plotDistribution = new DatasetPermutationBuilder()
    .addLabels([Ability.VisualArticulation])
    .applyLabelVariants(distributionDisplays);
const readDistribution = new DatasetPermutationBuilder()
    .addLabels([Ability.Interpretation])
    .applyLabelVariants(distributionDisplays);
const justifyDisplay = new DatasetPermutationBuilder()
    .addLabels([
        Area.StatisticalVariable, Scope.DataRepresentation, Ability.ProcedureApplicability, Ability.TextualArticulation
    ]);
const digitalChart = new DatasetPermutationBuilder()
    .addLabels([Scope.Spreadsheet, Ability.VisualArticulation, Ability.Interpretation])
    .applyLabelVariants([
        [Area.FrequencyDistribution, Scope.BarGraph],
        [Area.RelativeFrequency, Scope.PieChart],
        [Area.StatisticalVariable, Scope.TimeSeriesPlot],
        ...distributionDisplays
    ]);

// 5.8 — Reconcile a probability claim with its graphic
const interpretMediaRisk = new DatasetPermutationBuilder()
    .addLabels([
        Area.ProbabilityEvent, Scope.ProbabilityRepresentation, Ability.VisualReception,
        Ability.ResultInterpretation, Ability.TextualArticulation
    ]);

// 5.9 — Interpret a probability estimated from observations
const interpretEstimate = new DatasetPermutationBuilder()
    .addLabels([
        Area.ParameterEstimation, Area.RandomExperiment, Area.RelativeFrequency,
        Scope.ObservedDataEvidence, Ability.ResultInterpretation
    ]);

// 5.10 — Combine branch probabilities or joint counts over successive stages
const multistageEvent = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.ProbabilityEvent, Scope.FixedLengthJointTrial, Ability.VisualReception, Ability.ProcedureExecution
    ])
    .applyLabelVariants([
        [Area.MultiplicationProbabilityRule, Area.AdditionProbabilityRule, Scope.ProbabilityTree],
        [Area.FrequencyDistribution, Area.RelativeFrequency, Scope.TwoWayTable]
    ]);
const jointProbability = multistageEvent();
const digitalJointProbability = multistageEvent().addLabels([Scope.StatisticalTool]);

// 5.11 — Identify the conditioning group in a visual model
const conditioningModel = () => new DatasetPermutationBuilder()
    .addLabels([Area.ConditionalProbability, Ability.VisualReception, Ability.ConceptClassification])
    .applyLabelVariants([[Scope.ProbabilityTree], [Scope.TwoWayTable]]);
const recognizeConditioning = conditioningModel();
const digitalRecognizeConditioning = conditioningModel().addLabels([Scope.StatisticalTool]);

export const spec: CompetencyTarget[] = [
    // Number and operations
    ...toTargets('KMK.MSA22.im.f7t-interpret-directed-quantity', shared.interpretDirectedQuantity()),
    ...toTargets('KMK.MSA22.im.f7t-record-directed-quantity', shared.recordDirectedQuantity()),
    ...toTargets('KMK.MSA22.im.f7t-reference-zero', shared.referenceZero()),
    ...toTargets('KMK.MSA22.im.x2q-classify-irrationals', classifyIrrationals),
    ...toTargets('KMK.MSA22.im.x2q-explain-refinement', explainRefinement),
    ...toTargets('KMK.MSA22.im.x2q-locate-irrationals', locateIrrationals),
    ...toTargets('KMK.MSA22.im.x2q-order-irrationals', orderIrrationals),
    ...toTargets('KMK.MSA22.im.a4x-directed-sum', shared.directedSum()),
    ...toTargets('KMK.MSA22.im.a4x-subtraction-move', shared.subtractionMove()),
    ...toTargets('KMK.MSA22.im.a4x-partition-product', shared.partitionProduct()),
    ...toTargets('KMK.MSA22.im.a4x-interpret-division', shared.interpretDivision()),
    ...toTargets('KMK.MSA22.im.d3q-factor-pairs', shared.factorPairs()),
    ...toTargets('KMK.MSA22.im.d3q-divisibility', shared.divisibility()),
    ...toTargets('KMK.MSA22.im.d3q-prime-or-composite', shared.primeOrComposite()),
    ...toTargets('KMK.MSA22.im.d3q-common-factor', shared.commonFactor()),
    ...toTargets('KMK.MSA22.im.e2b-efficient-form', shared.efficientForm()),
    ...toTargets('KMK.MSA22.im.e2b-power-of-ten-estimate', shared.powerOfTenEstimate()),
    ...toTargets('KMK.MSA22.im.q7y-running-score', shared.runningScore()),
    ...toTargets('KMK.MSA22.im.q7y-signed-stories', shared.signedStories()),
    ...toTargets('KMK.MSA22.im.q7y-operation-stories', shared.operationStories()),
    ...toTargets('KMK.MSA22.im.r4d-interpret-part', shared.interpretPart()),
    ...toTargets('KMK.MSA22.im.f5h-regroup-sums', shared.regroupSums()),
    ...toTargets('KMK.MSA22.im.f5h-simplify-products', shared.simplifyProducts()),
    ...toTargets('KMK.MSA22.im.s4s-benchmark-estimate', shared.estimateFractionCalculation()),
    ...toTargets('KMK.MSA22.im.s4s-bound-result', shared.boundResult()),
    ...toTargets('KMK.MSA22.im.h3q-interpret-remainder', shared.interpretRemainder()),
    ...toTargets('KMK.MSA22.im.d7d-reverse-division', shared.reverseDivision()),
    ...toTargets('KMK.MSA22.im.b3c-find-part', shared.findPart()),
    ...toTargets('KMK.MSA22.im.b3c-find-whole', shared.findWhole()),
    ...toTargets('KMK.MSA22.im.b3c-rate-from-change', shared.rateFromChange()),
    ...toTargets('KMK.MSA22.im.c6y-evaluate-powers', shared.evaluatePowers()),
    ...toTargets('KMK.MSA22.im.c6y-evaluate-roots', shared.evaluateRoots()),
    ...toTargets('KMK.MSA22.im.a6r-written-calculation', shared.writtenCalculation()),
    ...toTargets('KMK.MSA22.im.d7z-count-arrangements', countArrangements),
    ...toTargets('KMK.MSA22.im.v3q-extend-numbers', shared.extendNumbers()),

    // Quantities and measurement
    ...toTargets('KMK.MSA22.im.h5b-read-length', shared.iterateLengthUnit()),
    ...toTargets('KMK.MSA22.im.h5b-count-squares', shared.countSquares()),
    ...toTargets('KMK.MSA22.im.h5b-count-cubes', shared.countCubes()),
    ...toTargets('KMK.MSA22.im.h5b-fractional-packing', shared.fractionalPacking()),
    ...toTargets('KMK.MSA22.im.r4u-rescale-direct', shared.convertMeasures()),
    ...toTargets('KMK.MSA22.im.c2a-benchmark-estimate', shared.estimateWithReference()),
    ...toTargets('KMK.MSA22.im.s9z-rectangle-area', shared.rectangleArea()),
    ...toTargets('KMK.MSA22.im.s9z-polygon-perimeter', shared.polygonPerimeter()),
    ...toTargets('KMK.MSA22.im.s9z-triangle-area', shared.triangleArea()),
    ...toTargets('KMK.MSA22.im.s9z-circle-measures', shared.circleMeasures()),
    ...toTargets('KMK.MSA22.im.s9z-rectilinear-area', shared.rectilinearArea()),
    ...toTargets('KMK.MSA22.im.a5s-prism-volume', shared.prismVolume()),
    ...toTargets('KMK.MSA22.im.a5s-prism-pyramid-surface', shared.prismPyramidSurface()),
    ...toTargets('KMK.MSA22.im.a5s-solid-volume', solidVolume),
    ...toTargets('KMK.MSA22.im.a5s-joined-volume', shared.joinedVolume()),
    ...toTargets('KMK.MSA22.im.a5s-exposed-faces', shared.exposedFaces()),
    ...toTargets('KMK.MSA22.im.d4p-read-lengths', shared.readInstrumentLengths()),
    ...toTargets('KMK.MSA22.im.d4p-measure-angle', shared.measureAngle()),
    ...toTargets('KMK.MSA22.im.d4p-compute-with-data', shared.computeWithData()),
    ...toTargets('KMK.MSA22.im.d4p-report-precision', shared.reportPrecision()),
    ...toTargets('KMK.MSA22.im.t7d-right-length', shared.rightTriangleMeasure()),
    ...toTargets('KMK.MSA22.im.t7d-similar-measures', shared.similarTriangleMeasure()),
    ...toTargets('KMK.MSA22.im.t7d-angle-relations', shared.angleRelations()),
    ...toTargets('KMK.MSA22.im.t7d-applied-trigonometry', appliedTrigonometry()),

    // Patterns and functions
    ...toTargets('KMK.MSA22.im.u9b-form-expression', shared.formExpression()),
    ...toTargets('KMK.MSA22.im.u9b-interpret-forms', shared.interpretForms()),
    ...toTargets('KMK.MSA22.im.u9b-interpret-group', interpretGroup),
    ...toTargets('KMK.MSA22.im.z9g-linked-percent', shared.linkedPercent()),
    ...toTargets('KMK.MSA22.im.z4t-read-scale', shared.readScale()),
    ...toTargets('KMK.MSA22.im.z4t-rescale', shared.rescale()),
    ...toTargets('KMK.MSA22.im.z6g-test-function', testFunction),
    ...toTargets('KMK.MSA22.im.z6g-model-linear', shared.modelLinear()),
    ...toTargets('KMK.MSA22.im.z6g-tabulate-and-plot', shared.tabulateAndPlot()),
    ...toTargets('KMK.MSA22.im.z6g-recover-rule', shared.recoverRule()),
    ...toTargets('KMK.MSA22.im.z6g-plot-quadratic', plotQuadratic),
    ...toTargets('KMK.MSA22.im.a5h-compare-linear', compareLinear),
    ...toTargets('KMK.MSA22.im.f5q-solve-linear-story', shared.solveLinearStory()),
    ...toTargets('KMK.MSA22.im.f5q-scale-mixture', shared.scaleMixture()),
    ...toTargets('KMK.MSA22.im.h9r-transform-equation', transformEquation),
    ...toTargets('KMK.MSA22.im.h9r-solve-quadratic', solveQuadratic),
    ...toTargets('KMK.MSA22.im.h9r-transform-system', transformSystem),
    ...toTargets('KMK.MSA22.im.h9r-plot-system', plotSystem),
    ...toTargets('KMK.MSA22.im.e6f-count-linear', countLinear),
    ...toTargets('KMK.MSA22.im.e6f-classify-system', classifySystem),
    ...toTargets('KMK.MSA22.im.g5s-determine-features', shared.determineFeatures()),
    ...toTargets('KMK.MSA22.im.g5s-connect-equation-line', shared.connectEquationLine()),
    ...toTargets('KMK.MSA22.im.g5s-link-values', shared.linkValues()),
    ...toTargets('KMK.MSA22.im.g5s-identify-zeros', identifyZeros),
    ...toTargets('KMK.MSA22.im.g5s-locate-vertex', locateVertex),
    ...toTargets('KMK.MSA22.im.c6d-form-model', formModel),
    ...toTargets('KMK.MSA22.im.c6d-solve-model', solveModel),
    ...toTargets('KMK.MSA22.im.b4t-interpret-slope', shared.interpretSlope()),
    ...toTargets('KMK.MSA22.im.b4t-interpret-interval', interpretInterval),

    // Space and shape
    ...toTargets('KMK.MSA22.im.x9g-idealize', shared.idealize()),
    ...toTargets('KMK.MSA22.im.p6d-predict-plane', shared.predictPlane()),
    ...toTargets('KMK.MSA22.im.r2c-plot-polygons', shared.plotPolygons()),
    ...toTargets('KMK.MSA22.im.r2c-plot-rigid', shared.plotRigid()),
    ...toTargets('KMK.MSA22.im.r2a-net', shared.drawNet()),
    ...toTargets('KMK.MSA22.im.q7p-quadrilaterals', shared.quadrilaterals()),
    ...toTargets('KMK.MSA22.im.p5g-symmetry', shared.symmetry()),
    ...toTargets('KMK.MSA22.im.p5g-congruent', shared.congruent()),
    ...toTargets('KMK.MSA22.im.p5g-describe-congruence', shared.describeCongruence()),
    ...toTargets('KMK.MSA22.im.p5g-line-relations', shared.lineRelations()),
    ...toTargets('KMK.MSA22.im.p5g-similar', similar),
    ...toTargets('KMK.MSA22.im.p5g-describe-similarity', describeSimilarity),
    ...toTargets('KMK.MSA22.im.p5g-justify-congruence', justifyCongruence),
    ...toTargets('KMK.MSA22.im.p5g-justify-similarity', justifySimilarity),
    ...toTargets('KMK.MSA22.im.d9y-right-length', shared.rightTriangleMeasure()),
    ...toTargets('KMK.MSA22.im.d9y-similar-measures', shared.similarTriangleMeasure()),
    ...toTargets('KMK.MSA22.im.d9y-applied-trigonometry', appliedTrigonometry()),
    ...toTargets('KMK.MSA22.im.d9y-construct-tangent', constructTangent),
    ...toTargets('KMK.MSA22.im.d9y-explain-thales', explainThales),
    ...toTargets('KMK.MSA22.im.d9y-pythagorean-converse', pythagoreanConverse),
    ...toTargets('KMK.MSA22.im.d9y-prove-pythagoras', provePythagoras),
    ...toTargets('KMK.MSA22.im.d9y-prove-with-similarity', proveWithSimilarity),
    ...toTargets('KMK.MSA22.im.d9y-justify-ratios', justifyRatios),
    ...toTargets('KMK.MSA22.im.b4c-measured-drawing', shared.measuredDrawing()),
    ...toTargets('KMK.MSA22.im.b4c-classical-construction', shared.classicalConstruction()),
    ...toTargets('KMK.MSA22.im.r6c-triangle-solutions', triangleSolutions),

    // Data and chance
    ...toTargets('KMK.MSA22.im.t6x-read-study-table', shared.readStudyTable()),
    ...toTargets('KMK.MSA22.im.t6x-identify-departures', shared.identifyDepartures()),
    ...toTargets('KMK.MSA22.im.e2q-run-simulation', shared.runSimulation()),
    ...toTargets('KMK.MSA22.im.e2q-compound-simulation', compoundSimulation),
    ...toTargets('KMK.MSA22.im.u7c-choose-sampling-frame', chooseSamplingFrame),
    ...toTargets('KMK.MSA22.im.r6x-organize-paired-data', shared.organizePairedData()),
    ...toTargets('KMK.MSA22.im.r6x-sort-and-graph', shared.sortAndGraph()),
    ...toTargets('KMK.MSA22.im.t4e-center', shared.interpretCenter()),
    ...toTargets('KMK.MSA22.im.b9f-draw-bars', shared.drawBars()),
    ...toTargets('KMK.MSA22.im.b9f-read-bars', shared.readBars()),
    ...toTargets('KMK.MSA22.im.b9f-plot-distribution', plotDistribution),
    ...toTargets('KMK.MSA22.im.u2a-observed-rate', shared.observedRate()),
    ...toTargets('KMK.MSA22.im.g9h-simple-probability', shared.simpleProbability())
];

const irrationalRootExtension = defineImplementationPackage({
    id: 'irrational-root-extension',
    description: 'Use a length whose exact value cannot be expressed as a ratio of integers.',
    generators: [{module: 'rational-root-boundaries', strategy: 'new'}],
    views: [{module: 'irrational-root-counterexample', strategy: 'new'}]
});

const decimalMethodEvaluation = defineImplementationPackage({
    id: 'decimal-method-evaluation',
    description: 'Evaluate a written decimal calculation and explain why its steps preserve place value.',
    generators: [{module: 'decimal-algorithm-traces', strategy: 'new'}],
    views: [{module: 'decimal-step-review', strategy: 'new'}]
});

const powerRootAlgorithms = defineImplementationPackage({
    id: 'power-root-algorithms',
    description: 'Select, trace and evaluate power and root methods and implement iterative approximations in ' +
        'a spreadsheet.',
    generators: [{module: 'power-root-method-traces', strategy: 'new'}],
    views: [
        {module: 'power-root-method-choice', strategy: 'new'},
        {module: 'power-root-method-steps', strategy: 'new'},
        {module: 'power-root-method-review', strategy: 'new'},
        {module: 'spreadsheet-root-iteration', strategy: 'new'}
    ]
});

const mutualEncounterCounts = defineImplementationPackage({
    id: 'mutual-encounter-counts',
    description: 'Count unordered pairs in a group and account for double counting.',
    generators: [{module: 'complete-pair-events', strategy: 'new'}],
    views: [{module: 'paired-event-count', strategy: 'new'}]
});

const generalizedSequenceContinuation = defineImplementationPackage({
    id: 'generalized-sequence-continuation',
    description: 'Continue a sequence by interpreting a variable as a general number.',
    generators: [{module: 'variable-sequence-seeds', strategy: 'new'}],
    views: [{module: 'symbolic-sequence-extension', strategy: 'new'}]
});

const coneSphereSurfaces = defineImplementationPackage({
    id: 'cone-sphere-surfaces',
    description: 'Use a cone’s slant height and base or a sphere’s radius to calculate its surface area.',
    generators: [{module: 'curved-solid-volume-relations', strategy: 'expand'}],
    views: [{module: 'curved-surface-calculation', strategy: 'new'}]
});

const rightTriangleMeasurement = defineImplementationPackage({
    id: 'right-triangle-measurement',
    description: 'Select the side ratio that determines an unknown side or angle of a right triangle.',
    generators: [{module: 'right-triangle-ratio-relations', strategy: 'expand'}],
    views: [{module: 'right-triangle-ratio-measure', strategy: 'new'}]
});

const groupedContextExpressions = defineImplementationPackage({
    id: 'grouped-context-expressions',
    description: 'Model a product with two variable factors and relate its expansion to the original ' +
        'quantities.',
    generators: [{module: 'quadratic-rational-contexts', strategy: 'expand'}],
    views: [
        {module: 'grouped-quantity-product', strategy: 'new'},
        {module: 'contextual-product-rewrite', strategy: 'new'}
    ]
});

const quadraticRepresentations = defineImplementationPackage({
    id: 'quadratic-representations',
    description: 'Recover a quadratic rule and explain corresponding features in a graph, value table and ' +
        'equation.',
    generators: [{module: 'quadratic-feature-records', strategy: 'new'}],
    views: [
        {module: 'quadratic-rule-recovery', strategy: 'new'},
        {module: 'quadratic-feature-correspondence', strategy: 'new'}
    ]
});

const nonlinearFunctionComparison = defineImplementationPackage({
    id: 'nonlinear-function-comparison',
    description: 'Compare rates of change of linear, quadratic and inversely proportional quantities over ' +
        'intervals.',
    generators: [{module: 'paired-function-relations', strategy: 'expand'}],
    views: [{module: 'compare-changing-rates', strategy: 'new'}]
});

const quadraticEquationMethods = defineImplementationPackage({
    id: 'quadratic-equation-methods',
    description: 'Solve quadratic equations by trials or graphing and compare the efficiency of available ' +
        'methods.',
    generators: [{module: 'quadratic-equations', strategy: 'expand'}],
    views: [
        {module: 'quadratic-root-trials', strategy: 'new'},
        {module: 'quadratic-equation-intersection', strategy: 'new'},
        {module: 'quadratic-solution-method-choice', strategy: 'new'}
    ]
});

const linearSystemMethods = defineImplementationPackage({
    id: 'linear-system-methods',
    description: 'Organize systematic trials for a linear system and compare solution methods for the given ' +
        'problem.',
    generators: [{module: 'planar-linear-systems', strategy: 'expand'}],
    views: [
        {module: 'linear-system-trials', strategy: 'new'},
        {module: 'linear-system-method-choice', strategy: 'new'}
    ]
});

const realQuadraticSolutionCount = defineImplementationPackage({
    id: 'real-quadratic-solution-count',
    description: 'Determine and justify how many real solutions a quadratic equation has.',
    generators: [{module: 'quadratic-equations', strategy: 'expand'}],
    views: [{module: 'real-quadratic-solution-count', strategy: 'new'}]
});

const digitalFunctionApplications = defineImplementationPackage({
    id: 'digital-function-applications',
    description: 'Investigate a contextual model using graphing settings and interpret its output in the ' +
        'allowed domain.',
    generators: [{module: 'contextual-function-workspace', strategy: 'new'}],
    views: [{module: 'function-model-tool-solution', strategy: 'new'}]
});

const digitalSineModel = defineImplementationPackage({
    id: 'digital-sine-model',
    description: 'Model a periodic quantity with an unshifted sine curve and verify the amplitude and period ' +
        'digitally.',
    generators: [{module: 'sinusoidal-model-relations', strategy: 'expand'}],
    views: [{module: 'sine-model-workspace', strategy: 'new'}]
});

const changeOverIntervals = defineImplementationPackage({
    id: 'change-over-intervals',
    description: 'Use a worksheet to compare changes in a nonlinear quantity over equal intervals.',
    generators: [{module: 'function-interval-rate-relations', strategy: 'expand'}],
    views: [{module: 'function-change-sheet', strategy: 'new'}]
});

const nonlinearContextInvention = defineImplementationPackage({
    id: 'nonlinear-context-invention',
    description: 'Describe a plausible situation, units and domain for a given nonlinear function.',
    generators: [{module: 'nonlinear-context-rules', strategy: 'new'}],
    views: [{module: 'nonlinear-situation-invention', strategy: 'new'}]
});

const symmetryJustification = defineImplementationPackage({
    id: 'symmetry-justification',
    description: 'Explain whether a proposed transformation maps a figure onto itself.',
    generators: [{module: 'plane-transformation-relations', strategy: 'expand'}],
    views: [{module: 'symmetry-map-justification', strategy: 'new'}]
});

const linePositionJustification = defineImplementationPackage({
    id: 'line-position-justification',
    description: 'Justify the relative position of two lines from geometric constraints.',
    generators: [{module: 'plane-angle-theorem-relations', strategy: 'expand'}],
    views: [{module: 'line-position-argument', strategy: 'new'}]
});

const geometricContextDecisions = defineImplementationPackage({
    id: 'geometric-context-decisions',
    description: 'Use geometric properties to make a decision in a practical situation.',
    generators: [{module: 'geometric-idealization-scenes', strategy: 'expand'}],
    views: [{module: 'geometry-context-decision', strategy: 'new'}]
});

const rightTriangleConstruction = defineImplementationPackage({
    id: 'right-triangle-construction',
    description: 'Construct a right triangle at a given scale from a specified trigonometric ratio.',
    generators: [{module: 'ratio-construction-constraints', strategy: 'new'}],
    views: [{module: 'construct-with-right-triangle-ratio', strategy: 'new'}]
});

const semicircleMeasures = defineImplementationPackage({
    id: 'semicircle-measures',
    description: 'Use the right angle subtended by a diameter to determine a missing angle.',
    generators: [{module: 'circle-theorem-relations', strategy: 'expand'}],
    views: [{module: 'semicircle-angle-calculation', strategy: 'new'}]
});

const semicircleTangentProof = defineImplementationPackage({
    id: 'semicircle-tangent-proof',
    description: 'Prove tangency by relating a radius to an angle in a semicircle.',
    generators: [{module: 'circle-theorem-relations', strategy: 'expand'}],
    views: [{module: 'euclidean-theorem-proof', strategy: 'expand'}]
});

const rightTriangleRatioProof = defineImplementationPackage({
    id: 'right-triangle-ratio-proof',
    description: 'Derive an identity from side ratios in an arbitrary right triangle.',
    generators: [{module: 'right-triangle-ratio-relations', strategy: 'expand'}],
    views: [{module: 'euclidean-theorem-proof', strategy: 'reuse'}]
});

const locusConstructionSolvability = defineImplementationPackage({
    id: 'locus-construction-solvability',
    description: 'Count the intersections of two loci and justify when a point construction is possible and ' +
        'unique.',
    generators: [{module: 'locus-intersection-constraints', strategy: 'new'}],
    views: [{module: 'geometry-locus-solvability', strategy: 'new'}]
});

const studyInstrumentDesign = defineImplementationPackage({
    id: 'study-instrument-design',
    description: 'Design a study with a population, sampling rule and data collection instrument suited to ' +
        'the question.',
    generators: [{module: 'statistical-questions', strategy: 'expand'}],
    views: [{module: 'study-protocol', strategy: 'new'}]
});

const quartileSummary = defineImplementationPackage({
    id: 'quartile-summary',
    description: 'Find and interpret lower and upper quartiles using an explicit convention.',
    generators: [{module: 'numerical-data', strategy: 'reuse'}],
    views: [{module: 'contextual-quartiles', strategy: 'new'}]
});

const readDistributionPlots = defineImplementationPackage({
    id: 'read-distribution-plots',
    description: 'Interpret histogram counts and box plot summaries in the units of the observations.',
    generators: [{module: 'numerical-data', strategy: 'reuse'}],
    views: [{module: 'read-distribution-plot', strategy: 'new'}]
});

const chartChoice = defineImplementationPackage({
    id: 'chart-choice',
    description: 'Choose a display and justify its suitability for the data and the analysis goal.',
    generators: [{module: 'display-choice-data', strategy: 'new'}],
    views: [{module: 'justify-chart-choice', strategy: 'new'}]
});

const mediaRiskInterpretation = defineImplementationPackage({
    id: 'media-risk-interpretation',
    description: 'Relate a probability claim in a headline to the event and reference group in its graphic.',
    generators: [{module: 'reported-risk-graphics', strategy: 'new'}],
    views: [{module: 'risk-graphic-interpretation', strategy: 'new'}]
});

const trialEstimateMeaning = defineImplementationPackage({
    id: 'trial-estimate-meaning',
    description: 'Explain what an observed success proportion estimates and what it implies for a further ' +
        'trial.',
    generators: [{module: 'chance-frequency-estimate', strategy: 'reuse'}],
    views: [{module: 'interpret-trial-estimate', strategy: 'new'}]
});

const twoStageChanceModels = defineImplementationPackage({
    id: 'two-stage-chance-models',
    description: 'Use a tree or a table to calculate a multistage probability or recognize a conditioning ' +
        'group.',
    generators: [{module: 'two-stage-experiments', strategy: 'new'}],
    views: [
        {module: 'joint-event-visual', strategy: 'new'},
        {module: 'joint-event-tool', strategy: 'new'},
        {module: 'recognize-conditional-event', strategy: 'new'},
        {module: 'condition-filter-preview', strategy: 'new'}
    ]
});

// Recheck shared pending definitions for equivalence when their packages become active.
export const implementationTodos: ImplementationTodo[] = [
    // Number and operations
    ...toImplementationTodos('KMK.MSA22.im.f7t-use-counts-and-parts',
        shared.useCountsAndParts(), packages.countsAndParts,
        'Read how many objects are available and how many equal parts of a measured unit are used. Express both ' +
        'quantities with suitable numerals and units.'),
    ...toImplementationTodos('KMK.MSA22.im.a4x-explain-partial-steps',
        shared.explainPartialSteps(), packages.rationalPartialCalculations,
        'Show an informal calculation in stages, splitting a term, factor or dividend. Explain how each partial ' +
        'value contributes to the same result.'),
    ...toImplementationTodos('KMK.MSA22.im.d3q-prime-product',
        shared.primeProduct(), packages.primeFactorDecomposition,
        'Show repeated factors in a prime product and check the product against the original number.'),
    ...toImplementationTodos('KMK.MSA22.im.e2b-choose-scientific-form',
        shared.chooseScientificForm(), packages.scientificFormChoice,
        'Read the required use, choose a notation and express the same value exactly. Explain the tradeoff ' +
        'between compact comparison and direct reading.'),
    ...toImplementationTodos('KMK.MSA22.im.q7y-change-story', shared.changeStory(), packages.rationalDifferenceContext,
        'Assign the initial and final readings to the two operands. Describe the setting and explain how ' +
        'reversing the readings changes the sign of the difference in the same unit.'),
    ...toImplementationTodos('KMK.MSA22.im.v5r-need-integers', shared.needIntegers(), packages.numberSystemExtensions,
        'Give a pair of natural numbers with a negative difference and explain why it forces a move to integers.'),
    ...toImplementationTodos('KMK.MSA22.im.v5r-need-fractions',
        shared.needFractions(), packages.numberSystemExtensions,
        'Choose nondivisible integer inputs and justify why their quotient lies outside the integers but belongs ' +
        'to the rationals.'),
    ...toImplementationTodos('KMK.MSA22.im.v5r-need-irrationals', needIrrationals, irrationalRootExtension,
        'Supply a positive integer that is not a perfect square, use the square-root criterion to exclude ' +
        'rational solutions and explain how a real root solves the problem.'),
    ...toImplementationTodos('KMK.MSA22.im.r4d-explain-reference-whole',
        shared.explainReferenceWhole(), packages.fractionReferenceExamples,
        'Give an example partitioning one whole. In the comparison case give two whole sizes and explain why the ' +
        'same fraction describes different amounts. Name the equal parts and the count taken.'),
    ...toImplementationTodos('KMK.MSA22.im.r4d-parts-of-several',
        shared.partsOfSeveral(), packages.fractionReferenceExamples,
        'Describe an example such as seven fourths assembled across two equal bars. Identify the unit whole, ' +
        'quarters taken and any complete wholes.'),
    ...toImplementationTodos('KMK.MSA22.im.r4d-relative-share',
        shared.relativeShare(), packages.fractionReferenceExamples,
        'Compare collections with different totals but the same share. Explain how each chosen count relates to ' +
        'its own total.'),
    ...toImplementationTodos('KMK.MSA22.im.b4p-round-for-purpose',
        shared.roundForPurpose(), packages.rationalRoundingJustification,
        'Read the acceptable error or practical decision, name the coarsest adequate place, round the input and ' +
        'explain why the precision suffices.'),
    ...toImplementationTodos('KMK.MSA22.im.h3q-check-and-interpret',
        shared.checkAndInterpret(), packages.rationalResultReview,
        'Recompute a proposed value independently, judge its correctness and explain its sign and magnitude ' +
        'against an original reference. In the story case use the required units and named constraint.'),
    ...toImplementationTodos('KMK.MSA22.im.d7d-reverse-addition', shared.reverseAddition(), packages.rationalUndo,
        'Give a signed rational example and trace adding then subtracting the same amount, explaining the return ' +
        'to the start.'),
    ...toImplementationTodos('KMK.MSA22.im.d7d-recover-input', shared.undoOperation(), packages.rationalUndo,
        'Start from a known result and the operation on the input. Supply the inverse equation, solve for the ' +
        'input and justify the reversal. Multipliers and divisors must be nonzero.'),
    ...toImplementationTodos('KMK.MSA22.im.b3c-justify-share', shared.justifyShare(), packages.percentBarExplanation,
        'Use the marked whole, part and percent scale to explain why an amount corresponds to a given number per ' +
        'hundred.'),
    ...toImplementationTodos('KMK.MSA22.im.c6y-explain-power', shared.explainPower(), packages.elementaryPowerMeaning,
        'Translate a supplied positive integer power into equal factors and explain which number is repeated and ' +
        'how many times.'),
    ...toImplementationTodos('KMK.MSA22.im.c6y-explain-root', shared.explainRoot(), packages.elementaryPowerMeaning,
        'Justify the radical value with its defining square or cube. Explain the sign convention and how the ' +
        'index determines the power.'),
    ...toImplementationTodos('KMK.MSA22.im.a6r-select-and-describe',
        shared.selectAndDescribe(), packages.decimalMethodSelection,
        'Select an applicable procedure from competing methods for a decimal calculation. Describe its steps in ' +
        'order and justify the placement of the decimal point.'),
    ...toImplementationTodos('KMK.MSA22.im.a6r-evaluate-decimal-method',
        evaluateDecimalMethod, decimalMethodEvaluation,
        'Trace the work through the place-value columns. Identify the first invalid regrouping or placement and ' +
        'justify a repair, or explain why all steps are valid.'),
    ...toImplementationTodos('KMK.MSA22.im.a6r-choose-power-root-method', choosePowerRootMethod, powerRootAlgorithms,
        'Pick a procedure suited to the requested result and describe its starting value, update rule and ' +
        'stopping point. Contrast direct multiplication with narrowing a root interval by testing squares.'),
    ...toImplementationTodos('KMK.MSA22.im.a6r-trace-power-root-method', tracePowerRootMethod, powerRootAlgorithms,
        'Complete the running products for a positive integer exponent or update both endpoints after each ' +
        'square test for the requested number of bisections. Report the resulting power or root bounds.'),
    ...toImplementationTodos('KMK.MSA22.im.a6r-evaluate-power-root-method',
        evaluatePowerRootMethod, powerRootAlgorithms,
        'Check whether a proposed update and stopping rule deliver the right number of factors or retain the ' +
        'positive root in the final bracket. Explain a failing step or justify the valid method.'),
    ...toImplementationTodos('KMK.MSA22.im.f6r-implement-root-iteration', implementRootIteration, powerRootAlgorithms,
        'Write the seed and row formulas using references to fixed inputs and the preceding row. Fill the stated ' +
        'number of updates and give the resulting estimate or bracket. Test that changing the input updates the ' +
        'linked cells.'),
    ...toImplementationTodos('KMK.MSA22.im.d7z-count-combinations',
        shared.countCombinations(), packages.primarySystematicCounting,
        'Draw a systematic list, grid or tree of the choices, include each combination exactly once and give the ' +
        'total.'),
    ...toImplementationTodos('KMK.MSA22.im.d7z-count-pairs', countPairs, mutualEncounterCounts,
        'Count the encounters recorded by each of n people meeting every other person once. Relate the total to ' +
        'twice the number of encounters and divide by two. Explain the factor of two.'),
    ...toImplementationTodos('KMK.MSA22.im.v3q-continue-from-variable',
        continueFromVariable, generalizedSequenceContinuation,
        'Let a stand for any positive integer. Write the next terms after a when each step adds a stated ' +
        'increment or multiplies by a stated factor. Give expressions that work for every allowed a.'),

    // Quantities and measurement
    ...toImplementationTodos('KMK.MSA22.im.h5b-contextual-iteration',
        shared.contextualIteration(), packages.contextualUnitIteration,
        'Use a strip, floor tile or packing block specified in a story to find the number of repeated units and ' +
        'convert that count to a standard measure using the supplied scale.'),
    ...toImplementationTodos('KMK.MSA22.im.r4u-powered-units', shared.poweredUnits(), packages.poweredUnitConversion,
        'Convert a surface or solid measure. Exhibit the square or cube of the linear ratio in the solution.'),
    ...toImplementationTodos('KMK.MSA22.im.r4u-convert-currency',
        shared.convertCurrency(), packages.currencyValueConversion,
        'Give an equivalent price using the requested denomination, preserving cents.'),
    ...toImplementationTodos('KMK.MSA22.im.s9z-composite-area', shared.compositeArea(), packages.mixedPlaneMeasures,
        'Expose base, height and diameter as needed. Partition the plan, then add nonoverlapping areas using the ' +
        'correct circular fraction.'),
    ...toImplementationTodos('KMK.MSA22.im.s9z-composite-boundary',
        shared.compositeBoundary(), packages.mixedPlaneMeasures,
        'Trace exposed edges and arcs. Exclude joins, recover unlabelled edges and sum the exterior lengths.'),
    ...toImplementationTodos('KMK.MSA22.im.s9z-digital-measure',
        shared.measurePlaneDigitally(), packages.digitalPlaneMeasurement,
        'Build the figure and record the selected objects, commands, calculation and units. Distinguish the ' +
        'boundary length from the enclosed area, including intermediate measures for a composite.'),
    ...toImplementationTodos('KMK.MSA22.im.a5s-cylinder-surface',
        shared.cylinderSurface(), packages.cylinderSurfacePackage,
        'Unroll the lateral surface. Use circumference for its width and include both disks in the total.'),
    ...toImplementationTodos('KMK.MSA22.im.a5s-mixed-volume', mixedVolume, packages.mixedSolidMeasures,
        'Apply each component formula with the correct height, then add nonoverlapping volumes. Include a ' +
        'conical roof or two equal hemispherical ends on a cylinder. Combine the two caps into one sphere.'),
    ...toImplementationTodos('KMK.MSA22.im.a5s-mixed-surface', mixedSurface, packages.mixedSolidMeasures,
        'Match the footprints at each join, remove both hidden regions and sum the remaining plane or curved ' +
        'surfaces. Include a conical roof or two equal hemispherical ends on a cylinder. Combine the two caps ' +
        'into one sphere. Exclude the circular interfaces.'),
    ...toImplementationTodos('KMK.MSA22.im.a5s-digital-measure',
        measureSolidDigitally, packages.digitalSolidMeasurement,
        'Produce an ordered construction and measurement record, distinguishing exposed surface from enclosed ' +
        'volume. Name the selected objects, commands and resulting measure with units.'),
    ...toImplementationTodos('KMK.MSA22.im.a5s-round-surface', roundSurface, coneSphereSurfaces,
        'Use the slant height and radius for the lateral cone area and include the base disk. For a sphere, use ' +
        'four times the area of its great disk. Give square units.'),
    ...toImplementationTodos('KMK.MSA22.im.d4p-digital-readings',
        shared.digitalReadings(), packages.digitalLengthReadings,
        'Read a digital rangefinder from its indicated reference point and record the displayed distance in ' +
        'metres, preserving the decimal places.'),
    ...toImplementationTodos('KMK.MSA22.im.d4p-source-extraction',
        shared.sourceExtraction(), packages.measurementSourceDecisions,
        'Identify the required dimensions or masses in a printed table or digital specification with ' +
        'distractors. Preserve units and explain what each value measures.'),
    ...toImplementationTodos('KMK.MSA22.im.d4p-evaluate-method',
        shared.evaluateMethod(), packages.measurementSourceDecisions,
        'Compare the range, resolution and setup with the stated purpose and justify whether the proposed ' +
        'procedure is fit.'),
    ...toImplementationTodos('KMK.MSA22.im.d4p-evaluate-outcome',
        shared.evaluateOutcome(), packages.measurementSourceDecisions,
        'Compare a computed value with a capacity, clearance or tolerance, then explain whether the conclusion ' +
        'follows in context.'),
    ...toImplementationTodos('KMK.MSA22.im.t7d-digital-measure', digitalMeasure(), packages.digitalFigureMeasurement,
        'Record the figure construction, givens and chosen commands. Calculate the missing length or angle from ' +
        'the theorem, scale factor or side ratio and check it with a tool measurement. Report the value and ' +
        'units.'),
    ...toImplementationTodos('KMK.MSA22.im.t7d-ratio-measure', ratioMeasure(), rightTriangleMeasurement,
        'Identify the opposite, adjacent and hypotenuse relative to the reference angle. Choose and state a ' +
        'suitable ratio, substitute the given measures, solve for a length or recover an angle, and report ' +
        'units.'),

    // Patterns and functions
    ...toImplementationTodos('KMK.MSA22.im.p3h-use-roles', shared.useRoles(), packages.variableUse,
        'Use the stated situation to write a condition for one unknown, an identity over a domain or a relation ' +
        'with a varying input. Identify the letter and allowed values.'),
    ...toImplementationTodos('KMK.MSA22.im.p3h-give-examples', shared.giveExamples(), packages.variableUse,
        'Invent an example for the named role and state exactly what the letter stands for. Explain what fixes ' +
        'it, what is arbitrary or what may change.'),
    ...toImplementationTodos('KMK.MSA22.im.u9b-rewrite-expression',
        shared.rewriteExpression(), packages.contextualExpressionRewrite,
        'Use the adjustment described in words to complete the given starting-score expression and rewrite it in ' +
        'collected form. Show the transformation and keep the starting value symbolic.'),
    ...toImplementationTodos('KMK.MSA22.im.u9b-model-grouped-product', modelGroupedProduct, groupedContextExpressions,
        'Define the variable and construct a product for the total area of identical plots from their count and ' +
        'the relation between their dimensions. Show which grouped factor gives the second length.'),
    ...toImplementationTodos('KMK.MSA22.im.u9b-rewrite-grouped-product',
        rewriteGroupedProduct, groupedContextExpressions,
        'Use the given grouping of equal plots and the side-length relationship to expand the total-area product ' +
        'and collect powers. Retain the variable and its allowed range.'),
    ...toImplementationTodos('KMK.MSA22.im.z9g-percent-tool', shared.percentTool(), packages.percentGrowthSheet,
        'Read the rate and base assumptions. Write the cell formulas and resulting amounts for the displayed ' +
        'stages, preserving the original base when required.'),
    ...toImplementationTodos('KMK.MSA22.im.z4t-draw-from-measures',
        shared.drawFromMeasures(), packages.scalePlanFromMeasures,
        'Read the actual dimensions of the park or garden and the scale from prose alone. Draw the footprint on ' +
        'a blank grid. Show a labeled scale key and check the lengths against the given units.'),
    ...toImplementationTodos('KMK.MSA22.im.z6g-put-into-words',
        shared.putIntoWords(), packages.everydayFunctionTranslations,
        'Read the displayed record, name the changing quantities and describe how the output depends on the ' +
        'input. Supply a checkable pair with units.'),
    ...toImplementationTodos('KMK.MSA22.im.z6g-build-records',
        shared.buildRecords(), packages.everydayFunctionTranslations,
        'Read a rule in words, complete the corresponding table and draw the matching plot. For a tool exercise, ' +
        'specify input columns and axes in the supplied graphing panel.'),
    ...toImplementationTodos('KMK.MSA22.im.z6g-transfer-records',
        shared.transferRecords(), packages.everydayFunctionTranslations,
        'Read the plotted values to fill the missing table rows and plot different rows as missing points. In ' +
        'the graphing panel, identify the coordinates and choose the table columns for the plot.'),
    ...toImplementationTodos('KMK.MSA22.im.z6g-find-quadratic-rule', findQuadraticRule, quadraticRepresentations,
        'Given a quadratic family, read a marked vertex and one other point, find the scale factor and write the ' +
        'vertex form. Verify it against another observation.'),
    ...toImplementationTodos('KMK.MSA22.im.a5h-classify-dependence',
        shared.classifyDependence(), packages.directInverseContrast,
        'Use the story conditions to complete the missing data pairs, then show that one ratio and the other ' +
        'product stay constant. Name each relationship.'),
    ...toImplementationTodos('KMK.MSA22.im.a5h-compare-changing-rates',
        compareChangingRates, nonlinearFunctionComparison,
        'Read the paired plots and tables. Compare output changes over equal input steps, describe the pattern ' +
        'and explain what the changes mean for the quantities. For the digital version specify plot entries and ' +
        'a table step that displays both intervals.'),
    ...toImplementationTodos('KMK.MSA22.im.f5q-model-inverse',
        shared.modelInverse(), packages.inverseProportionalApplications,
        'Choose the quantities and admissible values. Derive a fixed-product equation from constraints such as a ' +
        'fixed route and a new speed. Solve and report the time with units.'),
    ...toImplementationTodos('KMK.MSA22.im.f5q-use-digital-model',
        shared.useDigitalModel(), packages.practicalModelSheet,
        'Select the relevant quantities from the situation. Specify the sheet formula, complete the input and ' +
        'output cells and answer the question with units.'),
    ...toImplementationTodos('KMK.MSA22.im.h9r-solve-by-trials',
        shared.solveByTrials(), packages.linearEquationMethods,
        'Use successive candidate values in both sides. Record the results, refine the choices and identify ' +
        'equality. Use a bounded search with an attainable exact root. In the sheet, enter formulas for the two ' +
        'sides in adjacent columns and identify the matching row.'),
    ...toImplementationTodos('KMK.MSA22.im.h9r-solve-graphically',
        shared.solveGraphically(), packages.linearEquationMethods,
        'Plot each side on the same scaled axes. Locate the exact intersection, give its input as the solution ' +
        'and check it. For software, specify the two plot entries and intersection output.'),
    ...toImplementationTodos('KMK.MSA22.im.h9r-solve-with-algebra-tool',
        shared.solveWithAlgebraTool(), packages.linearEquationMethods,
        'Fill the missing command and transformed equality in the shown algebra workspace. Preserve the solution ' +
        'while isolating the variable and verify it.'),
    ...toImplementationTodos('KMK.MSA22.im.h9r-compare-methods',
        shared.compareMethods(), packages.linearEquationMethods,
        'For the given equation, required accuracy and available grid, recommend a method and justify how ' +
        'another would differ in precision or effort.'),
    ...toImplementationTodos('KMK.MSA22.im.h9r-trial-quadratic', trialQuadratic, quadraticEquationMethods,
        'For each specified search interval tabulate the two sides at successive candidates and refine to a ' +
        'matching input. In the sheet version supply the formulas and matching rows.'),
    ...toImplementationTodos('KMK.MSA22.im.h9r-plot-quadratic', plotQuadraticEquation, quadraticEquationMethods,
        'Graph a parabola and a line in a common window. Identify all intersections including a possible ' +
        'tangency, report their input values and check them. For the digital version supply the window and ' +
        'intersection outputs.'),
    ...toImplementationTodos('KMK.MSA22.im.h9r-trial-system', trialSystem, linearSystemMethods,
        'Step through a bounded range of one coordinate, use the first equation to generate candidate pairs and ' +
        'test each against the second. Show the common pair. In the sheet version give the two cell formulas.'),
    ...toImplementationTodos('KMK.MSA22.im.h9r-compare-quadratic-methods',
        compareQuadraticMethods, quadraticEquationMethods,
        'Weigh trial, graph and algebra using the supplied quadratic equation, precision and available ' +
        'resources. Recommend an approach and justify its efficiency and reliability against an alternative.'),
    ...toImplementationTodos('KMK.MSA22.im.h9r-compare-system-methods', compareSystemMethods, linearSystemMethods,
        'Weigh trial, graph and algebra using the supplied pair of linear equations, precision and available ' +
        'resources. Recommend an approach and justify its efficiency and reliability against an alternative.'),
    ...toImplementationTodos('KMK.MSA22.im.e6f-count-quadratic', countQuadratic, realQuadraticSolutionCount,
        'Use the expression under the square root in the quadratic formula to justify zero, one or two real ' +
        'solutions. Explain why a repeated root contributes just one distinct value.'),
    ...toImplementationTodos('KMK.MSA22.im.g5s-identify-parameters',
        shared.identifyParameters(), packages.affineFeatureCorrespondence,
        'Mark the coefficient and constant in the rule. Explain which differences in the table and which rise, ' +
        'run and intercept on the graph exhibit them.'),
    ...toImplementationTodos('KMK.MSA22.im.g5s-connect-features', connectFeatures, quadraticRepresentations,
        'Identify the zero inputs or the turning point in the expression. Mark the matching table rows and graph ' +
        'locations and explain why they describe the same feature.'),
    ...toImplementationTodos('KMK.MSA22.im.c6d-predict-quantity',
        shared.predictQuantity(), packages.linearContextApplication,
        'Use a stated input inside the model interval. Evaluate the rule and explain the result with units and ' +
        'sign in the situation.'),
    ...toImplementationTodos('KMK.MSA22.im.c6d-recover-input',
        shared.recoverFunctionInput(), packages.linearContextApplication,
        'Identify the required output from the situation. Work backward from a stated nonconstant rule, verify ' +
        'the input lies in the model interval and explain its meaning with units.'),
    ...toImplementationTodos('KMK.MSA22.im.c6d-investigate-model', investigateModel, digitalFunctionApplications,
        'From the situation enter a linear, quadratic or exponential function and choose a window respecting the ' +
        'input domain. Use the trace to predict an output and interpret it with units.'),
    ...toImplementationTodos('KMK.MSA22.im.x5b-model-periodic', modelPeriodic, digitalSineModel,
        'Read the peak displacement and period of motion starting at equilibrium. Enter the sine rule in ' +
        'radians, set a graph window spanning two cycles and use the trace to check a peak and interpret a later ' +
        'displacement.'),
    ...toImplementationTodos('KMK.MSA22.im.b4t-describe-changing-rate', describeChangingRate, changeOverIntervals,
        'Enter the rule and formulas for differences per input unit on consecutive equal intervals. Use the ' +
        'resulting table to describe the direction and changing size of the change in context.'),
    ...toImplementationTodos('KMK.MSA22.im.z9t-invent-situation',
        shared.inventSituation(), packages.linearContextInvention,
        'Show only the rule. Name two plausible quantities with units, describe the starting amount and signed ' +
        'change, choose a sensible domain and verify an example. Accept any coherent story.'),
    ...toImplementationTodos('KMK.MSA22.im.z9t-invent-nonlinear-situation',
        inventNonlinearSituation, nonlinearContextInvention,
        'Name quantities, units and an admissible domain. Explain the extremum, fixed growth factor or constant ' +
        'product in that setting and verify example values. Accept any coherent story.'),

    // Space and shape
    ...toImplementationTodos('KMK.MSA22.im.x9g-name-features',
        shared.nameFeatures(), packages.geometricSceneDescription,
        'Mark a feature on a scene and ask for the geometric name. Show why a corner, direction, edge, opening, ' +
        'face or object fits it.'),
    ...toImplementationTodos('KMK.MSA22.im.x9g-describe-relations',
        shared.describeRelations(), packages.geometricSceneDescription,
        'Indicate the relevant edges or faces in a building or street scene. Require their relation in words and ' +
        'cite geometric evidence.'),
    ...toImplementationTodos('KMK.MSA22.im.p6d-predict-space', shared.predictSpace(), packages.solidMotionPrediction,
        'Use a directional marker on a solid with a given axis, mirror plane or displacement. Predict the new ' +
        'location and facing of the marker, then explain.'),
    ...toImplementationTodos('KMK.MSA22.im.r2c-plot-dilation',
        shared.plotDilation(), packages.coordinateDilationDrawing,
        'Show the center and scale factor. Plot all image vertices and join them, preserving rays from the ' +
        'center.'),
    ...toImplementationTodos('KMK.MSA22.im.r2c-plot-digitally',
        shared.plotDigitally(), packages.digitalCoordinateImages,
        'Provide vertex entries and an ordered transform command plus a labelled image. Verify correspondence ' +
        'between the construction record and the result.'),
    ...toImplementationTodos('KMK.MSA22.im.r2a-identify-net', shared.identifyNet(), packages.identifyNetSolid,
        'Distinguish possible closed solids from the numbers and shapes of faces and the joins on folding.'),
    ...toImplementationTodos('KMK.MSA22.im.r2a-construct-model',
        shared.constructModel(), packages.specifiedSolidModels,
        'Build a frame with edges and joins or give a reproducible digital solid with labelled dimensions. Show ' +
        'the correspondence to the specified bases and apex or lateral edges.'),
    ...toImplementationTodos('KMK.MSA22.im.r2a-identify-model', shared.identifyModel(), packages.specifiedSolidModels,
        'Use a frame or rendered model to name the solid and identify its base or bases.'),
    ...toImplementationTodos('KMK.MSA22.im.q7p-angles', shared.classifyAngles(), packages.angleSizeClasses,
        'Use a marked angle, including straight and reflex cases, to classify the opening with reference to ' +
        'right and straight angles.'),
    ...toImplementationTodos('KMK.MSA22.im.q7p-triangles',
        shared.classifyTriangles(), packages.triangleDualClassification,
        'Read side and angle markings on the same triangle. State both its side and angle classes and explain ' +
        'each judgment in writing.'),
    ...toImplementationTodos('KMK.MSA22.im.q7p-solids', shared.classifySolids(), packages.solidFamilyClassification,
        'Sort varied, tilted examples by defining properties, distinguishing curved surfaces, the number of ' +
        'bases and whether edges meet at an apex.'),
    ...toImplementationTodos('KMK.MSA22.im.p5g-position', shared.describePosition(), packages.linePositionDescription,
        'Name the relevant lines and explain whether they intersect and how, including the perpendicular case.'),
    ...toImplementationTodos('KMK.MSA22.im.p5g-justify-symmetry', justifySymmetry, symmetryJustification,
        'Track vertices and edges under the given map. Explain why the complete boundary coincides, or give a ' +
        'counterexample to the proposed symmetry.'),
    ...toImplementationTodos('KMK.MSA22.im.p5g-justify-position', justifyPosition, linePositionJustification,
        'Use the given angle facts and a transversal to establish parallelism or use angle relationships to show ' +
        'that intersecting lines are perpendicular. Explain why the conclusion follows from the givens.'),
    ...toImplementationTodos('KMK.MSA22.im.p5g-context-decisions', contextDecisions, geometricContextDecisions,
        'Read the design constraints. Decide whether a pattern can be mirrored, a part will fit, a scale plan is ' +
        'faithful, or a guide rail has the required alignment. Explain the decision using the relevant geometric ' +
        'invariant.'),
    ...toImplementationTodos('KMK.MSA22.im.d9y-construct-pythagoras',
        shared.constructPythagoras(), packages.theoremLedConstructions,
        'Construct a segment of prescribed squared length from given legs. Retain the right-angle and length ' +
        'marks, then verify the square relation. Leave instrument marks or a reproducible digital command ' +
        'sequence.'),
    ...toImplementationTodos('KMK.MSA22.im.d9y-construct-similarity',
        shared.constructSimilarity(), packages.theoremLedConstructions,
        'Construct a similar triangle to scale with corresponding angles and sides marked. Check the common ' +
        'scale factor. Leave instrument marks or a reproducible digital command sequence.'),
    ...toImplementationTodos('KMK.MSA22.im.d9y-ratio-measure', ratioMeasure(), rightTriangleMeasurement,
        'Identify the opposite, adjacent and hypotenuse relative to the reference angle. Choose and state a ' +
        'suitable ratio, substitute the given measures, solve for a length or recover an angle, and report ' +
        'units.'),
    ...toImplementationTodos('KMK.MSA22.im.d9y-digital-measure', digitalMeasure(), packages.digitalFigureMeasurement,
        'Record the figure construction, givens and chosen commands. Calculate the missing length or angle from ' +
        'the theorem, scale factor or side ratio and check it with a tool measurement. Report the value and ' +
        'units.'),
    ...toImplementationTodos('KMK.MSA22.im.d9y-construct-ratio', constructRatio, rightTriangleConstruction,
        'Choose side lengths in the stated sine, cosine or tangent ratio. Construct a perpendicular and complete ' +
        'the triangle to the specified scale. Indicate the reference angle and verify the ratio using the ' +
        'drawing marks or digital commands.'),
    ...toImplementationTodos('KMK.MSA22.im.d9y-thales-angle', thalesAngle, semicircleMeasures,
        'Identify the diameter, infer the right angle at the point on the circle, then use the triangle angle ' +
        'sum and the supplied acute angle to compute the other angle in degrees.'),
    ...toImplementationTodos('KMK.MSA22.im.d9y-prove-with-thales', proveWithThales, semicircleTangentProof,
        'For an arbitrary external point and circle center, take an intersection of the given circle with the ' +
        'circle on their joining segment as diameter. Deduce perpendicularity by Thales, then prove tangency. In ' +
        'the digital version include the construction record and justify the result for every admissible ' +
        'position.'),
    ...toImplementationTodos('KMK.MSA22.im.d9y-prove-with-ratios', proveWithRatios, rightTriangleRatioProof,
        'Express sine, cosine and tangent using the same acute angle. Use the common hypotenuse and nonzero ' +
        'adjacent side to prove that dividing sine by cosine gives tangent.'),
    ...toImplementationTodos('KMK.MSA22.im.r6c-locus-solutions', locusSolutions, locusConstructionSolvability,
        'Represent each condition by a line or circle. Vary one given distance and explain how intersection, ' +
        'tangency or separation determines zero, one or two admissible positions. State the limiting cases. Use ' +
        'distinct fixed centers for two circles.'),

    // Data and chance
    ...toImplementationTodos('KMK.MSA22.im.t6x-analyze-output', shared.analyzeOutput(), packages.surveyOutputAnalysis,
        'Trace the filtered rows or plotted categories and cite the denominator and count that support or refute ' +
        'the claim.'),
    ...toImplementationTodos('KMK.MSA22.im.e2q-compare-runs', shared.compareRuns(), packages.simulationRunDecision,
        'Use pooled hits and valid trial totals to decide whether an event looks more likely than a stated ' +
        'benchmark. Explain the effect of variation across runs.'),
    ...toImplementationTodos('KMK.MSA22.im.u7c-design-study', designStudy, studyInstrumentDesign,
        'Specify a population and sampling rule. Write a neutral item with response categories or specify an ' +
        'instrument, unit and measurement procedure. Show how to record each observation to answer the question.'),
    ...toImplementationTodos('KMK.MSA22.im.r6x-record-observations',
        shared.recordResults(), packages.primaryObservationRecords,
        'Transfer a sequence of readings or responses to a headed table, retaining order and repeated values.'),
    ...toImplementationTodos('KMK.MSA22.im.r6x-digital-records',
        shared.digitalRecords(), packages.surveyOutputAnalysis,
        'Select the value column, specify a tally formula or grouped counts and draw the chart linked to the ' +
        'indicated source cells.'),
    ...toImplementationTodos('KMK.MSA22.im.t4e-extremes-range', shared.extremesRange(), packages.observedRange,
        'Order the observations, identify the least and greatest values, subtract and explain both endpoints and ' +
        'the observed spread in context.'),
    ...toImplementationTodos('KMK.MSA22.im.t4e-quartiles', quartiles, quartileSummary,
        'Use the stated median-of-halves rule to find both quartiles. Explain each cut point in the original ' +
        'units and allow for ties.'),
    ...toImplementationTodos('KMK.MSA22.im.b9f-draw-sectors', shared.drawSectors(), packages.categoryShares,
        'Use the category shares to partition a circle proportionally and label all sectors.'),
    ...toImplementationTodos('KMK.MSA22.im.b9f-draw-series', shared.drawSeries(), packages.timeSeriesDisplays,
        'Place dated measurements on labeled axes and join them in time order.'),
    ...toImplementationTodos('KMK.MSA22.im.b9f-read-sectors', shared.readSectors(), packages.categoryShares,
        'State the share of the whole represented by a labeled sector and explain the denominator.'),
    ...toImplementationTodos('KMK.MSA22.im.b9f-read-series', shared.readSeries(), packages.timeSeriesDisplays,
        'Describe a change and identify its time interval from the joined observations.'),
    ...toImplementationTodos('KMK.MSA22.im.b9f-read-distribution', readDistribution, readDistributionPlots,
        'Read the count in a specified interval with the correct endpoints, or read the median and boundaries of ' +
        'the middle half. Explain the result using the variable and units.'),
    ...toImplementationTodos('KMK.MSA22.im.b9f-justify-display', justifyDisplay, chartChoice,
        'From a table and an analysis goal, choose a bar, pie, line, histogram or box display. Explain which ' +
        'feature it shows and what a plausible alternative would conceal.'),
    ...toImplementationTodos('KMK.MSA22.im.b9f-digital-chart', digitalChart, packages.spreadsheetChartPreview,
        'Mark source cells and chart settings, sketch the resulting chart and interpret a requested feature in ' +
        'terms of its source values.'),
    ...toImplementationTodos('KMK.MSA22.im.u5b-critique-framing', shared.critiqueFraming(), packages.mediaChartFraming,
        'Use the axis baselines and counts to explain the impression created, infer a plausible purpose from the ' +
        'headline and describe an effect on readers.'),
    ...toImplementationTodos('KMK.MSA22.im.t3z-specify-random-event',
        shared.specifyRandomEvent(), packages.everydayChanceAccounts,
        'Name the repeatable situation, its possible outcomes and the outcomes that constitute the event.'),
    ...toImplementationTodos('KMK.MSA22.im.t3z-interpret-media-risk', interpretMediaRisk, mediaRiskInterpretation,
        'Identify the event, reference group and time horizon. Use the visual denominator and highlighted part ' +
        'to explain what the reported probability does and does not predict.'),
    ...toImplementationTodos('KMK.MSA22.im.u2a-stability', shared.stability(), packages.trialCountReliability,
        'Compare the spread of estimates across repeated small and large batches under one fixed chance model. ' +
        'Explain why more trials usually help and why an individual estimate can still move away.'),
    ...toImplementationTodos('KMK.MSA22.im.u2a-interpret-estimate', interpretEstimate, trialEstimateMeaning,
        'Use the observed proportion to state what is being estimated under the same conditions. Explain why the ' +
        'estimate does not dictate the next outcome.'),
    ...toImplementationTodos('KMK.MSA22.im.g9h-weighted-event', shared.weightedEvent(), packages.simpleEventWeights,
        'Select the outcomes that constitute the event and add their supplied weights.'),
    ...toImplementationTodos('KMK.MSA22.im.g9h-digital-probability',
        shared.digitalProbability(), packages.simpleEventWeights,
        'Complete the formula for a highlighted spreadsheet cell using the relevant outcome rows, then report ' +
        'the event probability.'),
    ...toImplementationTodos('KMK.MSA22.im.g9h-joint-probability', jointProbability, twoStageChanceModels,
        'Trace the disjoint paths that satisfy the event, multiply along each and sum. In the table variant ' +
        'combine the corresponding joint counts and divide by the grand total.'),
    ...toImplementationTodos('KMK.MSA22.im.g9h-digital-joint-probability',
        digitalJointProbability, twoStageChanceModels,
        'Choose the ordered stage variables and appropriate count or branch settings in the tool. Use its ' +
        'preview to calculate the result. Trace the disjoint paths that satisfy the event, multiply along each ' +
        'and sum. In the table variant combine the corresponding joint counts and divide by the grand total.'),
    ...toImplementationTodos('KMK.MSA22.im.p2e-recognize-conditioning', recognizeConditioning, twoStageChanceModels,
        'Match a question framed as “among …” to the conditional branch or restricted row or column. Identify ' +
        'the event and distinguish the reversed condition and the joint share.'),
    ...toImplementationTodos('KMK.MSA22.im.p2e-digital-recognize-conditioning',
        digitalRecognizeConditioning, twoStageChanceModels,
        'Choose the filter and check which branches or cells remain in the tool preview. Match a question framed ' +
        'as “among …” to the conditional branch or restricted row or column. Identify the event and distinguish ' +
        'the reversed condition and the joint share.')
];

const realLineCompleteness = defineOntologyPackage({
    id: 'real-line-completeness',
    description: 'Distinguish the absence of gaps in the real line from finding finite decimal approximations.',
    changes: [{dimension: 'Area', entities: ['RealLineCompleteness']}]
});

export const ontologyTodos: OntologyTodo[] = [
    toOntologyTodo('KMK.MSA22.im.x2q', 'Explain completeness of the real line', realLineCompleteness,
        'Explain why shrinking nested closed intervals isolate one real point even when no rational number ' +
        'lies in all of them. Use rational bounds on the square root of two as an example.'),
    toOntologyTodo('KMK.MSA22.im.b3c', 'Calculate simple interest', packages.simpleInterest,
        'Explain how a fixed principal, annual rate and term determine the interest earned.'),
    toOntologyTodo('KMK.MSA22.im.r4u', 'Choose a suitable measurement unit', packages.measurementUnitChoice,
        'Justify a unit for a duration, mass, price, length, area, volume or angle given its purpose and magnitude.'),
    toOntologyTodo('KMK.MSA22.im.r4u', 'Convert between turns and degrees', packages.turnAngleScale,
        'Express the same rotation in degrees and as a fraction of a full turn.'),
    toOntologyTodo('KMK.MSA22.im.c2a', 'Recall and use a familiar benchmark', packages.everydayMeasureBenchmarks,
        'Supply a typical magnitude from everyday experience and use it to judge a proposed measurement.'),
    toOntologyTodo('KMK.MSA22.im.z9g', 'Model the balance under simple interest', packages.simpleInterest,
        'Show how the original principal and equal interest increments determine the balance over several periods.'),
    toOntologyTodo('KMK.MSA22.im.r2a', 'Draw an oblique projection', packages.obliqueSolidRepresentations,
        'Draw a prism or pyramid using the specified front face, receding direction and depth scale.'),
    toOntologyTodo('KMK.MSA22.im.r2a', 'Read an oblique drawing', packages.obliqueSolidRepresentations,
        'Identify the solid, its base and hidden faces from a drawing of a prism or pyramid.')
];

export const beyondScope: BeyondScopeEntry[] = [
    {
        standardId: 'KMK.MSA22.im.q7y',
        title: 'Calculate entirely mentally',
        description: 'A written result or explanation cannot establish whether the learner used paper or a calculator. ' +
        'Retain the result and observable strategy in separate exercises.'
    },
    {
        standardId: 'KMK.MSA22.im.d4p',
        title: 'Take measurements independently',
        description: 'A static artifact cannot establish which locations were sampled, whether the instrument was aligned or tared, or whether the learner operated the device independently.'
    },
    {
        standardId: 'KMK.MSA22.im.r6x',
        title: 'Collect data in the field',
        description: 'A completed record can be checked for structure. ' +
        'It cannot verify that the learner collected these measurements, contacted people or retrieved records independently.'
    },
    {
        standardId: 'KMK.MSA22.im.u2a',
        title: 'Conduct physical random trials',
        description: 'An image can support an estimate from a recorded sequence. ' +
        'It cannot establish that the learner performed the trials fairly or recorded them as they occurred.'
    }
];

// Existing Primary and ESA groups are extended in secondary-esa.ts.
export const equivalentTargets: TargetEquivalence[] = [
    {
        targets: [
            'KMK.ESA22.ie.s7d-interpret-directed-quantity',
            'KMK.MSA22.im.f7t-interpret-directed-quantity'
        ],
        reason: 'Both interpret a signed rational quantity relative to a stated reference. Writing the number is ' +
            'separate.'
    },
    {
        targets: ['KMK.ESA22.ie.s7d-record-directed-quantity', 'KMK.MSA22.im.f7t-record-directed-quantity'],
        reason: 'Both encode direction and magnitude from words as a signed rational number with the same ' +
            'reference convention.'
    },
    {
        targets: ['KMK.ESA22.ie.s7d-reference-zero', 'KMK.MSA22.im.f7t-reference-zero'],
        reason: 'Both explain the meaning of the zero level in context. Finding a signed displacement is a ' +
            'separate task.'
    },
    {
        targets: ['KMK.ESA22.ie.t4y-directed-sum', 'KMK.MSA22.im.a4x-directed-sum'],
        reason: 'Both explain rational addition by tracing directed displacements on a number line.'
    },
    {
        targets: ['KMK.ESA22.ie.t4y-subtraction-move', 'KMK.MSA22.im.a4x-subtraction-move'],
        reason: 'Both explain subtraction of a signed rational as movement by its opposite. Finding the difference ' +
            'alone is separate.'
    },
    {
        targets: ['KMK.ESA22.ie.t4y-partition-product', 'KMK.MSA22.im.a4x-partition-product'],
        reason: 'Both explain multiplication by a fraction as equal parts of the given quantity.'
    },
    {
        targets: ['KMK.ESA22.ie.t4y-interpret-division', 'KMK.MSA22.im.a4x-interpret-division'],
        reason: 'Both interpret the groups or units in the same fractional divisions. Justifying the inverse ' +
            'operation stays separate.'
    },
    {
        targets: ['KMK.ESA22.ie.t4x-factor-pairs', 'KMK.MSA22.im.d3q-factor-pairs'],
        reason: 'Both enumerate every positive factor pair through the same bounds. A single divisibility test is ' +
            'separate.'
    },
    {
        targets: ['KMK.ESA22.ie.t4x-divisibility', 'KMK.MSA22.im.d3q-divisibility'],
        reason: 'Both decide whether a given positive integer divides another in the same small ranges.'
    },
    {
        targets: ['KMK.ESA22.ie.t4x-prime-or-composite', 'KMK.MSA22.im.d3q-prime-or-composite'],
        reason: 'Both distinguish primes from composites by positive factors over the same ranges.'
    },
    {
        targets: ['KMK.ESA22.ie.t4x-common-factor', 'KMK.MSA22.im.d3q-common-factor'],
        reason: 'Both recover the greatest common factor from the same natural-number domain.'
    },
    {
        targets: ['KMK.ESA22.ie.c3t-efficient-form', 'KMK.MSA22.im.e2b-efficient-form'],
        reason: 'Both choose an equivalent decimal or percentage to simplify a rational calculation. Scientific ' +
            'notation stays separate.'
    },
    {
        targets: ['KMK.ESA22.ie.c3t-power-of-ten-estimate', 'KMK.MSA22.im.e2b-power-of-ten-estimate'],
        reason: 'Both estimate magnitude using powers of ten with either sign of exponent. Choosing a display ' +
            'format is separate.'
    },
    {
        targets: ['KMK.ESA22.ie.f5h-running-score', 'KMK.MSA22.im.q7y-running-score'],
        reason: 'Both compute a final score from signed changes with the same rational operands and allowed ' +
            'rewrites.'
    },
    {
        targets: ['KMK.ESA22.ie.f5h-signed-stories', 'KMK.MSA22.im.q7y-signed-stories'],
        reason: 'Both solve the same signed rational stories, including all three fractional division profiles.'
    },
    {
        targets: ['KMK.ESA22.ie.f5h-operation-stories', 'KMK.MSA22.im.q7y-operation-stories'],
        reason: 'Both give a context to a signed sum, product or quotient. Explaining a difference has its own ' +
            'prompt.'
    },
    {
        targets: ['KMK.ESA22.ie.e2b-interpret-part', 'KMK.MSA22.im.r4d-interpret-part'],
        reason: 'Both read the shaded fraction of one partitioned whole. Several wholes and relative shares stay ' +
            'separate.'
    },
    {
        targets: ['KMK.ESA22.ie.q7t-regroup-sums', 'KMK.MSA22.im.f5h-regroup-sums'],
        reason: 'Both regroup signed rational sums by commutativity or associativity, including subtraction.'
    },
    {
        targets: ['KMK.ESA22.ie.q7t-simplify-products', 'KMK.MSA22.im.f5h-simplify-products'],
        reason: 'Both simplify rational products and quotients by the same laws and inverse relationships.'
    },
    {
        targets: ['KMK.ESA22.ie.t7h-benchmark-estimate', 'KMK.MSA22.im.s4s-benchmark-estimate'],
        reason: 'Both bound a fractional sum or difference using quarter benchmarks. Checking a supplied result ' +
            'stays separate.'
    },
    {
        targets: ['KMK.ESA22.ie.t7h-bound-result', 'KMK.MSA22.im.s4s-bound-result'],
        reason: 'Both propagate rational bounds through changes in temperature to assess a proposed reading.'
    },
    {
        targets: ['KMK.ESA22.ie.c6p-interpret-remainder', 'KMK.MSA22.im.h3q-interpret-remainder'],
        reason: 'Both use the practical constraints to decide how to treat a nonzero division remainder.'
    },
    {
        targets: ['KMK.ESA22.ie.e5c-reverse-division', 'KMK.MSA22.im.d7d-reverse-division'],
        reason: 'Both justify multiplication as the inverse of division for the same fractional operand ' +
            'combinations.'
    },
    {
        targets: ['KMK.ESA22.ie.z2e-find-part', 'KMK.MSA22.im.b3c-find-part'],
        reason: 'Both find a percentage part from the whole and rate. Recovering the whole and interest ' +
            'calculations stay separate.'
    },
    {
        targets: ['KMK.ESA22.ie.z2e-find-whole', 'KMK.MSA22.im.b3c-find-whole'],
        reason: 'Both recover the original whole from a known part and a positive percentage.'
    },
    {
        targets: ['KMK.ESA22.ie.z2e-rate-from-change', 'KMK.MSA22.im.b3c-rate-from-change'],
        reason: 'Both use the correct reference quantity to find percent change or absolute percent error.'
    },
    {
        targets: ['KMK.ESA22.ie.f3b-evaluate-powers', 'KMK.MSA22.im.c6y-evaluate-powers'],
        reason: 'Both evaluate a single rational base raised to a small nonnegative integer power. Algorithm ' +
            'evaluation is separate.'
    },
    {
        targets: ['KMK.ESA22.ie.f3b-evaluate-roots', 'KMK.MSA22.im.c6y-evaluate-roots'],
        reason: 'Both evaluate exact square and cube roots. Approximation and its digital implementation stay ' +
            'separate.'
    },
    {
        targets: ['KMK.ESA22.ie.h5x-written-calculation', 'KMK.MSA22.im.a6r-written-calculation'],
        reason: 'Both carry out the same written base-ten operations and operand profiles. Choosing and evaluating ' +
            'a method stay separate.'
    },
    {
        targets: ['KMK.P22.i1.u6f-extend-numbers', 'KMK.MSA22.im.v3q-extend-numbers'],
        reason: 'Both extend a numeric pattern by a given increment or factor. Using a variable for a general term ' +
            'stays separate.'
    },
    {
        targets: ['KMK.ESA22.ie.t7p-read-length', 'KMK.MSA22.im.h5b-read-length'],
        reason: 'Both measure whole lengths by iterating the same equal units over the same ranges.'
    },
    {
        targets: ['KMK.ESA22.ie.t7p-fractional-packing', 'KMK.MSA22.im.h5b-fractional-packing'],
        reason: 'Both determine volume by packing a prism with cubes of fractional edge length.'
    },
    {
        targets: ['KMK.ESA22.ie.v6c-rectangle-area', 'KMK.MSA22.im.s9z-rectangle-area'],
        reason: 'Both compute rectangle area from its dimensions in direct and contextual questions.'
    },
    {
        targets: ['KMK.ESA22.ie.v6c-polygon-perimeter', 'KMK.MSA22.im.s9z-polygon-perimeter'],
        reason: 'Both compute triangle or rectangle perimeter from side lengths. Composite boundaries stay ' +
            'separate.'
    },
    {
        targets: ['KMK.ESA22.ie.v6c-triangle-area', 'KMK.MSA22.im.s9z-triangle-area'],
        reason: 'Both derive triangle area by composition or dissection across the same three angle classes.'
    },
    {
        targets: ['KMK.ESA22.ie.v6c-circle-measures', 'KMK.MSA22.im.s9z-circle-measures'],
        reason: 'Both use the given circle dimension to find circumference or area. Mixed figures stay separate.'
    },
    {
        targets: ['KMK.ESA22.ie.v6c-rectilinear-area', 'KMK.MSA22.im.s9z-rectilinear-area'],
        reason: 'Both partition rectilinear figures into rectangles and combine their areas. Curved boundaries ' +
            'stay separate.'
    },
    {
        targets: ['KMK.ESA22.ie.v9e-prism-volume', 'KMK.MSA22.im.a5s-prism-volume'],
        reason: 'Both find prism volume from a rectangular, triangular or trapezoidal base and height. Curved ' +
            'solids are separate.'
    },
    {
        targets: ['KMK.ESA22.ie.v9e-prism-pyramid-surface', 'KMK.MSA22.im.a5s-prism-pyramid-surface'],
        reason: 'Both recover the surface of a prism or pyramid by summing the faces of its net.'
    },
    {
        targets: ['KMK.ESA22.ie.v9e-joined-volume', 'KMK.MSA22.im.a5s-joined-volume'],
        reason: 'Both add the volumes of joined cubes or prisms. Assemblies of unlike solids are separate.'
    },
    {
        targets: ['KMK.ESA22.ie.v9e-exposed-faces', 'KMK.MSA22.im.a5s-exposed-faces'],
        reason: 'Both find the same exposed face areas and omit shared interfaces. Curved composite surfaces stay ' +
            'separate.'
    },
    {
        targets: ['KMK.ESA22.ie.q9g-read-lengths', 'KMK.MSA22.im.d4p-read-lengths'],
        reason: 'Both read whole centimetres from a pictured instrument. Independent field measurement stays ' +
            'separate.'
    },
    {
        targets: ['KMK.ESA22.ie.q9g-measure-angle', 'KMK.MSA22.im.d4p-measure-angle'],
        reason: 'Both read the same degree scale on a protractor. Deriving an angle by a theorem is separate.'
    },
    {
        targets: ['KMK.ESA22.ie.q9g-compute-with-data', 'KMK.MSA22.im.d4p-compute-with-data'],
        reason: 'Both combine the same measured quantities in compatible units to answer a multistep question.'
    },
    {
        targets: ['KMK.ESA22.ie.q9g-report-precision', 'KMK.MSA22.im.d4p-report-precision'],
        reason: 'Both judge reported precision against the resolution of the observed or supplied measurements.'
    },
    {
        targets: ['KMK.ESA22.ie.q3d-angle-relations', 'KMK.MSA22.im.t7d-angle-relations'],
        reason: 'Both calculate angles using adjacent, complementary, supplementary or vertical pairs. ' +
            'Trigonometry is separate.'
    },
    {
        targets: ['KMK.MSA22.im.t7d-applied-trigonometry', 'KMK.MSA22.im.d9y-applied-trigonometry'],
        reason: 'Both strands require a contextual right-triangle solution combining Pythagoras and a ' +
            'trigonometric ratio. A direct ratio or proof stays separate.'
    },
    {
        targets: ['KMK.ESA22.ie.r2s-form-expression', 'KMK.MSA22.im.u9b-form-expression'],
        reason: 'Both translate the same contextual relationship into a literal expression. Products of two ' +
            'variable factors stay separate.'
    },
    {
        targets: ['KMK.ESA22.ie.r2s-interpret-forms', 'KMK.MSA22.im.u9b-interpret-forms'],
        reason: 'Both interpret equivalent symbolic forms against one verbal rule. Producing the rewrite is ' +
            'separate.'
    },
    {
        targets: ['KMK.ESA22.ie.t5u-linked-percent', 'KMK.MSA22.im.z9g-linked-percent'],
        reason: 'Both apply successive percentage changes to find the final amount. Fixed-principal interest stays ' +
            'separate.'
    },
    {
        targets: ['KMK.ESA22.ie.e9s-read-scale', 'KMK.MSA22.im.z4t-read-scale'],
        reason: 'Both convert a length or area on a drawing to its real measure using the supplied scale.'
    },
    {
        targets: ['KMK.ESA22.ie.e9s-rescale', 'KMK.MSA22.im.z4t-rescale'],
        reason: 'Both redraw a supplied plan using two scale keys. Drawing from written dimensions is separate.'
    },
    {
        targets: ['KMK.ESA22.ie.u6d-model-linear', 'KMK.MSA22.im.z6g-model-linear'],
        reason: 'Both translate a constant rate and initial amount in words into a linear equation. Broader ' +
            'modelling stays separate.'
    },
    {
        targets: ['KMK.ESA22.ie.u6d-tabulate-and-plot', 'KMK.MSA22.im.z6g-tabulate-and-plot'],
        reason: 'Both tabulate a contextual linear equation and plot the resulting ordered pairs.'
    },
    {
        targets: ['KMK.ESA22.ie.u6d-recover-rule', 'KMK.MSA22.im.z6g-recover-rule'],
        reason: 'Both recover a contextual linear equation from a table or graph. Recovering a quadratic rule ' +
            'stays separate.'
    },
    {
        targets: ['KMK.ESA22.ie.q3f-solve-linear-story', 'KMK.MSA22.im.f5q-solve-linear-story'],
        reason: 'Both form and solve an affine equation to find the missing quantity in a two-step story.'
    },
    {
        targets: ['KMK.ESA22.ie.q3f-scale-mixture', 'KMK.MSA22.im.f5q-scale-mixture'],
        reason: 'Both scale the components of a mixture to a second total in the same ratio.'
    },
    {
        targets: ['KMK.ESA22.ie.q6q-determine-features', 'KMK.MSA22.im.g5s-determine-features'],
        reason: 'Both determine slope and intercept from a given linear graph or table. Quadratic features stay ' +
            'separate.'
    },
    {
        targets: ['KMK.ESA22.ie.q6q-connect-equation-line', 'KMK.MSA22.im.g5s-connect-equation-line'],
        reason: 'Both explain the correspondence between a linear equation and the plotted line.'
    },
    {
        targets: ['KMK.ESA22.ie.q6q-link-values', 'KMK.MSA22.im.g5s-link-values'],
        reason: 'Both identify corresponding values in a linear rule, table and graph. Nonlinear features stay ' +
            'separate.'
    },
    {
        targets: ['KMK.ESA22.ie.h4x-interpret-slope', 'KMK.MSA22.im.b4t-interpret-slope'],
        reason: 'Both interpret a signed constant rate and its reference value in context. Changes over nonlinear ' +
            'intervals stay separate.'
    },
    {
        targets: ['KMK.ESA22.ie.q9f-idealize', 'KMK.MSA22.im.x9g-idealize'],
        reason: 'Both choose a rectangle or cylinder to model the same physical features. Naming the features ' +
            'stays separate.'
    },
    {
        targets: ['KMK.ESA22.ie.h4q-predict-plane', 'KMK.MSA22.im.p6d-predict-plane'],
        reason: 'Both predict and explain the result of a plane translation, rotation or reflection. Spatial views ' +
            'stay separate.'
    },
    {
        targets: ['KMK.ESA22.ie.y7f-plot-polygons', 'KMK.MSA22.im.r2c-plot-polygons'],
        reason: 'Both plot polygons from the same coordinate domains in direct and contextual settings.'
    },
    {
        targets: ['KMK.ESA22.ie.y7f-plot-rigid', 'KMK.MSA22.im.r2c-plot-rigid'],
        reason: 'Both plot every vertex after a prescribed translation, rotation or reflection. Dilation is ' +
            'separate.'
    },
    {
        targets: ['KMK.ESA22.ie.y9y-net', 'KMK.MSA22.im.r2a-net'],
        reason: 'Both draw a net for the same prisms and pyramids. Oblique projections and interpreting nets stay ' +
            'separate.'
    },
    {
        targets: ['KMK.ESA22.ie.d2a-quadrilaterals', 'KMK.MSA22.im.q7p-quadrilaterals'],
        reason: 'Both classify rhombi, rectangles and squares by their defining properties.'
    },
    {
        targets: ['KMK.ESA22.ie.b7x-symmetry', 'KMK.MSA22.im.p5g-symmetry'],
        reason: 'Both describe symmetries of the same quadrilaterals and regular polygons. Justifying the symmetry ' +
            'stays separate.'
    },
    {
        targets: ['KMK.ESA22.ie.b7x-congruent', 'KMK.MSA22.im.p5g-congruent'],
        reason: 'Both decide congruence of two plane figures. Giving a transformation sequence or proof stays ' +
            'separate.'
    },
    {
        targets: ['KMK.ESA22.ie.b7x-describe-congruence', 'KMK.MSA22.im.p5g-describe-congruence'],
        reason: 'Both describe the rigid motion or sequence mapping one congruent figure onto the other.'
    },
    {
        targets: ['KMK.ESA22.ie.b7x-line-relations', 'KMK.MSA22.im.p5g-line-relations'],
        reason: 'Both classify figures by parallel or perpendicular sides. Justifying a relative position is ' +
            'separate.'
    },
    {
        targets: ['KMK.ESA22.ie.u4s-measured-drawing', 'KMK.MSA22.im.b4c-measured-drawing'],
        reason: 'Both draw the same three figure families to stated measurements with an instrument or geometry ' +
            'tool.'
    },
    {
        targets: ['KMK.ESA22.ie.u4s-classical-construction', 'KMK.MSA22.im.b4c-classical-construction'],
        reason: 'Both construct the same copies, bisectors, perpendiculars and parallels with instruments or ' +
            'software.'
    },
    {
        targets: ['KMK.ESA22.ie.b9b-read-study-table', 'KMK.MSA22.im.t6x-read-study-table'],
        reason: 'Both interpret joint and marginal counts or relative frequencies in a two-way survey table.'
    },
    {
        targets: ['KMK.ESA22.ie.b9b-identify-departures', 'KMK.MSA22.im.t6x-identify-departures'],
        reason: 'Both describe the pattern of a recorded distribution and identify departures in context.'
    },
    {
        targets: ['KMK.ESA22.ie.a7h-run-simulation', 'KMK.MSA22.im.e2q-run-simulation'],
        reason: 'Both decode the same simple digit simulation and estimate probability from completed trials. ' +
            'Compound stopping rules stay separate.'
    },
    {
        targets: ['KMK.ESA22.ie.q6r-organize-paired-data', 'KMK.MSA22.im.r6x-organize-paired-data'],
        reason: 'Both organize paired observations in a two-way table of counts or shares of all cases.'
    },
    {
        targets: ['KMK.ESA22.ie.q6r-sort-and-graph', 'KMK.MSA22.im.r6x-sort-and-graph'],
        reason: 'Both classify raw records before plotting totals at the same bar scales. Given frequencies are a ' +
            'different input.'
    },
    {
        targets: ['KMK.ESA22.ie.v5d-center', 'KMK.MSA22.im.t4e-center'],
        reason: 'Both compute and interpret the mean or median. Extremes, range and quartiles stay separate.'
    },
    {
        targets: ['KMK.ESA22.ie.c7z-draw-bars', 'KMK.MSA22.im.b9f-draw-bars'],
        reason: 'Both plot given category totals at the same four bar scales. Choosing a display and making ' +
            'numerical plots stay separate.'
    },
    {
        targets: ['KMK.ESA22.ie.c7z-read-bars', 'KMK.MSA22.im.b9f-read-bars'],
        reason: 'Both recover category counts from the same four bar scales. Reading a histogram or box plot stays ' +
            'separate.'
    },
    {
        targets: ['KMK.ESA22.ie.v3d-observed-rate', 'KMK.MSA22.im.u2a-observed-rate'],
        reason: 'Both update the observed success fraction to estimate an event probability. Interpretation and ' +
            'reliability stay separate.'
    },
    {
        targets: ['KMK.ESA22.ie.x3u-simple-probability', 'KMK.MSA22.im.g9h-simple-probability'],
        reason: 'Both count favourable outcomes in a uniform finite sample space. Weights and multistage trials ' +
            'stay separate.'
    }
];
