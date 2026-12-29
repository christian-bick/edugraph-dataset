import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {
    defineImplementationPackage, defineOntologyPackage, toImplementationTodos, toOntologyTodo, toTargets
} from '../../lib/dataset-permutation-builder.ts';
import type {
    BeyondScopeEntry, CompetencyTarget, ImplementationTodo, OntologyTodo, TargetEquivalence
} from '../../types/ml-engine.ts';
import * as shared from './_builders.ts';
import * as packages from './_packages.ts';

// Allgemeine Hochschulreife (2012), mathematical content.
// The source hierarchy selects the level and alternatives. Common tasks keep one source ID.

// L 1.1.2 — Explain elimination from pivot to back substitution
const explainElimination = new DatasetPermutationBuilder()
    .addLabels([
        Area.SystemOfEquations, Area.SystemElimination, Area.LinearSystemSolutionSet,
        Scope.SymbolicAlgebraicRepresentation, Ability.DeductiveReasoning, Ability.TextualArticulation
    ]);

// L 1.1.3 — Limits of difference quotients and rectangle sums
const derivativeFromLimit = new DatasetPermutationBuilder()
    .addLabels([
        Area.FirstPrinciplesDifferentiation, Area.FunctionLocalLimitBehavior,
        Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution
    ]);
const integralFromLimit = new DatasetPermutationBuilder()
    .addLabels([
        Area.DefiniteIntegral, Area.RiemannSum, Area.SequenceConvergence, Scope.CartesianCoordinateSystem,
        Scope.GraphicalAlgebraicRepresentation, Scope.SymbolicAlgebraicRepresentation,
        Ability.ProcedureExecution, Ability.VisualReception
    ]);

// L 1.1.4 — Encode indexed records or network connections
const encodeDataMatrix = new DatasetPermutationBuilder()
    .addLabels([Area.MatrixNotation, Area.MatrixStructure, Ability.Formalization])
    .applyLabelVariants([[], [Area.AdjacencyMatrix]]);

// L 1.1.5 (A1) — Compose or reverse a process
const matrixProcess = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicModeling, Area.RowColumnProduct, Area.MatrixNotation, Ability.TextualReception,
        Ability.Formalization, Ability.ResultInterpretation
    ]);
const modelProduct = matrixProcess().addLabels([Area.MatrixConformability]);
const reverseMatrixProcess = matrixProcess().addLabels([Area.MatrixInverse]);

// L 1.2.1 (A1) — Repeated transitions with a fixed row-stochastic matrix
const iterateTransition = new DatasetPermutationBuilder()
    .addLabels([
        Area.RowColumnProduct, Area.Iteration, Area.MarkovTransitionMatrix, Area.MarkovStateDistribution,
        Area.MatrixNotation, Ability.ProcedureExecution, Ability.ResultInterpretation
    ]);

// L 1.2.2 (A1) — Limiting rows and invariant distributions are different claims
const interpretLimitingMatrix = new DatasetPermutationBuilder()
    .addLabels([
        Area.MarkovTransitionMatrix, Area.MatrixStructure, Area.SequenceConvergence, Area.MatrixNotation,
        Ability.ResultInterpretation
    ]);
const interpretStationaryDistribution = new DatasetPermutationBuilder()
    .addLabels([
        Area.StationaryDistribution, Area.MarkovTransitionMatrix, Area.MatrixNotation,
        Ability.ResultInterpretation
    ]);

// L 2.1.1 — Segment lengths and plane angles in space
const spatialPythagoreanLength = new DatasetPermutationBuilder()
    .addLabels([Area.PythagoreanTheorem, Area.RightTriangle, Area.LengthCalculation, Scope.ThreeDimensional])
    .applyLabelVariants([[Ability.ProcedureExecution], [Ability.ProcedureInversion]])
    .applyLabelVariants([[], [Ability.TextualReception]]);
const displacementLength = new DatasetPermutationBuilder()
    .addLabels([
        Area.CoordinateDistance, Area.VectorComponents, Area.VectorMagnitude, Area.DotProduct,
        Scope.ThreeDimensional, Ability.ProcedureExecution
    ]);
const spatialAngle = new DatasetPermutationBuilder()
    .addLabels([Area.AngleCalculation, Scope.ThreeDimensional, Ability.ProcedureExecution])
    .applyLabelVariants([[Area.DotProduct, Area.VectorMagnitude], [Area.LawOfCosines, Area.CoordinateDistance]]);

// L 2.1.2 — Secant and tangent slopes from a graph
const secantSlope = new DatasetPermutationBuilder()
    .addLabels([
        Area.AverageRateOfChange, Area.NumericApproximation, Area.NumericFunction,
        Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Ability.ProcedureExecution,
        Ability.VisualReception
    ]);
const tangentSlope = new DatasetPermutationBuilder()
    .addLabels([
        Area.FunctionSlope, Area.InstantaneousRateOfChange, Scope.CartesianCoordinateSystem,
        Scope.GraphicalAlgebraicRepresentation, Ability.ProcedureExecution, Ability.VisualReception
    ]);

// L 2.1.3 — Interval and instantaneous rates of change
const averageRate = new DatasetPermutationBuilder()
    .addLabels([Area.AverageRateOfChange, Area.NumericFunction, Ability.ProcedureExecution])
    .applyLabelVariants([[Scope.SymbolicAlgebraicRepresentation], [Scope.TabularAlgebraicRepresentation]]);
const instantaneousRate = new DatasetPermutationBuilder()
    .addLabels([
        Area.Differentiation, Area.InstantaneousRateOfChange, Scope.SymbolicAlgebraicRepresentation,
        Ability.ProcedureExecution, Ability.TextualReception
    ]);
// L 4.1.3 asks for the same contextual interpretation at a point.
const interpretInstantaneousRate = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.InstantaneousRateOfChange, Scope.SymbolicAlgebraicRepresentation, Ability.ResultInterpretation,
        Ability.TextualReception
    ]);

// L 2.1.4 — Area between graphs
const boundedArea = new DatasetPermutationBuilder()
    .addLabels([
        Area.AreaIntegration, Area.DefiniteIntegral, Scope.CartesianCoordinateSystem,
        Scope.GraphicalAlgebraicRepresentation, Scope.SymbolicAlgebraicRepresentation, Ability.Formalization,
        Ability.ProcedureExecution, Ability.VisualReception
    ]);

// L 2.1.5 — Initial quantity plus signed change
const recoverStock = new DatasetPermutationBuilder()
    .addLabels([
        Area.AccumulationFunction, Area.DefiniteIntegral, Scope.SymbolicAlgebraicRepresentation,
        Ability.ProcedureExecution, Ability.TextualReception
    ]);

// L 2.1.6 — Sample spread
const contextualVariation = new DatasetPermutationBuilder()
    .addLabels([Ability.Interpretation, Ability.ProcedureExecution])
    .applyLabelVariants([[Area.InterquartileRange], [Area.MeanAbsoluteDeviation]]);
const quadraticSpread = new DatasetPermutationBuilder()
    .addLabels([
        Area.DataVariance, Area.DataStandardDeviation, Ability.ProcedureExecution, Ability.ResultInterpretation
    ]);

// L 2.1.7 — Expectation and standard deviation under a discrete law
const calculateExpectation = new DatasetPermutationBuilder()
    .addLabels([Area.ExpectedValue, Ability.ProcedureExecution]);
const interpretExpectation = new DatasetPermutationBuilder()
    .addLabels([Area.ExpectedValue, Ability.ResultInterpretation]);
const discreteStandardDeviation = new DatasetPermutationBuilder()
    .addLabels([
        Area.DiscreteProbabilityDistribution, Area.RandomVariableStandardDeviation, Ability.ProcedureExecution,
        Ability.ResultInterpretation
    ]);

// L 2.2.1 (A2) — Shortest distances involving lines and planes
const distanceFromPoint = new DatasetPermutationBuilder()
    .addLabels([
        Area.Point, Area.OrthogonalProjection, Area.CoordinateDistance, Scope.ThreeDimensional,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([[Area.LineParametrization], [Area.NormalVectorEquation]]);
// Only a pair of lines can be skew. Intersecting objects have zero separation.
const spatialPairs = [
    [Area.LineParametrization],
    [Area.LineParametrization, Area.NormalVectorEquation],
    [Area.NormalVectorEquation]
];
const distanceBetweenObjects = new DatasetPermutationBuilder()
    .addLabels([Scope.ThreeDimensional, Ability.ProcedureExecution, Ability.DeductiveReasoning])
    .applyLabelVariants([
        ...spatialPairs.flatMap(pair => [
            [...pair, Area.ParallelismRelation, Area.OrthogonalProjection, Area.CoordinateDistance],
            [...pair, Area.IntersectionRelation]
        ]),
        [Area.LineParametrization, Area.SkewLines, Area.OrthogonalProjection, Area.CoordinateDistance]
    ]);

// L 2.2.2 — Volumes of revolution about the x-axis
const revolvedVolume = new DatasetPermutationBuilder()
    .addLabels([
        Area.DefiniteIntegral, Area.DiskWasherIntegration, Area.SolidOfRevolution,
        Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation,
        Scope.SymbolicAlgebraicRepresentation, Ability.Formalization, Ability.ProcedureExecution,
        Ability.VisualReception
    ]);

// L 3.1.1 — Choose a coordinate frame
const coordinateModel = new DatasetPermutationBuilder()
    .addLabels([Scope.CartesianCoordinateSystem, Ability.SpatialInterpretation, Ability.Formalization])
    .applyLabelVariants([
        [Area.CoordinateAxes, Area.OrderedCoordinatePair, Scope.TwoDimensional],
        [Area.CartesianSpace, Scope.ThreeDimensional]
    ]);

// L 3.1.2 — Vector operations and collinearity
const constructResultant = new DatasetPermutationBuilder()
    .addLabels([Area.GeometricVectorCombination, Ability.VisualArticulation])
    .applyLabelVariants([[Area.Translation], [Area.Parallelogram], [Area.Difference]]);
const combineComponents = new DatasetPermutationBuilder()
    .addLabels([Area.EntrywiseCombination, Area.VectorComponents, Ability.ProcedureExecution])
    .applyLabelVariants([[Area.Addition], [Area.Subtraction]]);
const constructMultiple = new DatasetPermutationBuilder()
    .addLabels([Area.ScalarVectorMultiplication, Ability.VisualArticulation]);
const scaleComponents = new DatasetPermutationBuilder()
    .addLabels([Area.ScalarVectorMultiplication, Area.VectorComponents, Ability.ProcedureExecution]);
const testCollinearity = new DatasetPermutationBuilder()
    .addLabels([
        Area.VectorComponents, Area.ScalarVectorMultiplication, Area.LinearIndependence,
        Ability.ConceptClassification, Ability.DeductiveReasoning
    ])
    .applyLabelVariants([[Scope.TwoDimensional], [Scope.ThreeDimensional]]);

// L 3.1.3 — Geometric meaning of the dot product
const interpretDotProduct = new DatasetPermutationBuilder()
    .addLabels([Area.DotProduct, Area.VectorMagnitude, Ability.Interpretation])
    .applyLabelVariants([[Area.AcuteAngle], [Area.RightAngle, Area.VectorOrthogonality], [Area.ObtuseAngle]]);

// L 3.1.4 (A2) — Use vectors on the edges of polygons and polyhedra
const edgeVectors = () => new DatasetPermutationBuilder()
    .addLabels([Area.VectorComponents])
    .applyLabelVariants([[Area.Polygon, Scope.TwoDimensional], [Area.Polyhedron, Scope.ThreeDimensional]]);
const reconstructVertex = edgeVectors()
    .addLabels([Area.LinearCombination, Ability.ProcedureComposition, Ability.ProcedureExecution]);
const testEdges = edgeVectors()
    .addLabels([Ability.DeductiveReasoning])
    .applyLabelVariants([
        [Area.ParallelismRelation, Area.ScalarVectorMultiplication],
        [Area.PerpendicularityRelation, Area.DotProduct]
    ]);

// L 3.1.5 (A2) — Equations of lines and planes and positions of line pairs
const lineEquation = new DatasetPermutationBuilder()
    .addLabels([Area.LineParametrization, Area.VectorComponents, Ability.Formalization])
    .applyLabelVariants([[Scope.TwoDimensional], [Scope.ThreeDimensional]]);
const planeEquation = new DatasetPermutationBuilder()
    .addLabels([Scope.ThreeDimensional, Ability.Formalization])
    .applyLabelVariants([
        [Area.PlaneParametrization, Area.LinearIndependence],
        [Area.NormalVectorEquation, Area.NormalVector]
    ]);
const relativePosition = () => new DatasetPermutationBuilder()
    .addLabels([Area.LinearSystemSolutionSet, Ability.ConceptClassification, Ability.DeductiveReasoning]);
const classifyLines = relativePosition()
    .addLabels([Area.LineParametrization])
    .applyLabelVariants([
        ...[Scope.TwoDimensional, Scope.ThreeDimensional].flatMap(space => [
            [space, Area.SetEquality], [space, Area.ParallelismRelation], [space, Area.IntersectionRelation]
        ]),
        [Scope.ThreeDimensional, Area.SkewLines]
    ]);

// L 3.2.1 (A2) — Relative positions involving a plane
const classifyWithPlane = relativePosition()
    .addLabels([Area.NormalVectorEquation, Scope.ThreeDimensional])
    .applyLabelVariants([
        [Area.LineParametrization, Area.SetInclusion],
        [Area.LineParametrization, Area.IntersectionRelation],
        [Area.LineParametrization, Area.ParallelismRelation],
        [Area.SetEquality], [Area.IntersectionRelation], [Area.ParallelismRelation]
    ]);

// L 4.1.2 — Combine outputs or compose rules
const combineFunctionValues = new DatasetPermutationBuilder()
    .addLabels([Area.FunctionArithmetic, Scope.SymbolicAlgebraicRepresentation, Ability.Formalization]);
const composeFunctions = new DatasetPermutationBuilder()
    .addLabels([Area.FunctionComposition, Scope.SymbolicAlgebraicRepresentation, Ability.Formalization]);

// L 4.1.4 — Describe a varying rate by its derivative function
const rateRule = new DatasetPermutationBuilder()
    .addLabels([
        Area.DerivativeFunction, Area.Differentiation, Scope.SymbolicAlgebraicRepresentation,
        Ability.Formalization, Ability.TextualReception
    ]);
const rateBehavior = new DatasetPermutationBuilder()
    .addLabels([Area.DerivativeFunction, Area.FunctionSign, Ability.Interpretation, Ability.TextualReception])
    .applyLabelVariants([
        [Scope.SymbolicAlgebraicRepresentation],
        [Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Ability.VisualReception]
    ]);

// L 4.1.5 — Elementary derivatives and linearity
const symbolicCalculation = () => new DatasetPermutationBuilder()
    .addLabels([Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution]);
const elementaryDerivatives = symbolicCalculation()
    .applyLabelVariants([
        [Area.ConstantDerivativeIdentity], [Area.PowerDerivativeIdentity], [Area.ExponentialDerivativeIdentity],
        [Area.TrigonometricDerivativeIdentities, Scope.RadianScale]
    ]);
const derivativeLinearity = symbolicCalculation()
    .addLabels([Area.DerivativeLinearity]);

// L 4.1.6 — Product rule
const productRule = symbolicCalculation()
    .addLabels([Area.ProductRule]);

// L 4.1.7 — Monotonicity and extrema
const determineMonotonicity = new DatasetPermutationBuilder()
    .addLabels([
        Area.FirstDerivativeMonotonicityTest, Area.FunctionMonotonicity, Scope.SymbolicAlgebraicRepresentation,
        Ability.DeductiveReasoning
    ]);
const localExtrema = new DatasetPermutationBuilder()
    .addLabels([
        Area.FirstDerivativeExtremumTest, Area.FunctionCriticalPoints, Area.FunctionExtrema,
        Scope.SymbolicAlgebraicRepresentation, Ability.DeductiveReasoning
    ]);
const absoluteExtrema = symbolicCalculation()
    .addLabels([Area.ClosedIntervalExtremumMethod, Area.FunctionCriticalPoints, Area.FunctionExtrema]);

// L 4.1.8 — Sketch a derivative or a possible primitive
const derivativeSketch = () => new DatasetPermutationBuilder()
    .addLabels([
        Area.DerivativeFunction, Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation,
        Ability.VisualReception, Ability.VisualArticulation
    ]);
const sketchDerivative = derivativeSketch().addLabels([Area.FunctionSlope]);
const recoverGraph = derivativeSketch().addLabels([Area.Antidifferentiation]);

// L 4.1.9 — Interpret signed accumulation
const interpretAccumulation = new DatasetPermutationBuilder()
    .addLabels([Area.DefiniteIntegral, Ability.ResultInterpretation, Ability.TextualReception])
    .applyLabelVariants([
        [Scope.SymbolicAlgebraicRepresentation],
        [Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Ability.VisualReception]
    ]);

// L 4.1.10 — Geometric argument for the fundamental theorem
const geometricFundamentalTheorem = new DatasetPermutationBuilder()
    .addLabels([
        Area.AccumulationFunction, Area.FunctionLocalLimitBehavior, Area.FundamentalTheoremOfCalculus,
        Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation,
        Scope.SymbolicAlgebraicRepresentation, Ability.DeductiveReasoning, Ability.VisualReception
    ]);

// L 4.1.11 — Evaluate integrals using primitives
const findPrimitives = symbolicCalculation()
    .addLabels([Area.Antidifferentiation]);
const evaluateIntegral = symbolicCalculation()
    .addLabels([Area.Antidifferentiation, Area.DefiniteIntegral, Area.FundamentalTheoremOfCalculus]);

// L 4.1.12 — Assign scores to outcomes and construct their distribution
const defineRandomVariable = new DatasetPermutationBuilder()
    .addLabels([Area.RandomVariable, Area.SampleSpace, Ability.ConceptSpecification]);
const modelDistribution = new DatasetPermutationBuilder()
    .addLabels([Area.ProbabilityMassFunction, Ability.ProcedureExecution])
    .applyLabelVariants([
        [Area.ProbabilityModel, Scope.ComputedEvidence],
        [Area.RelativeFrequency, Scope.ObservedDataEvidence]
    ]);

// L 4.2.1 — Local linear approximation
const localLinearization = new DatasetPermutationBuilder()
    .addLabels([
        Area.InstantaneousRateOfChange, Area.LinearApproximation, Scope.SymbolicAlgebraicRepresentation,
        Ability.Interpretation
    ]);

// L 4.2.2 — Chain rule
const chainRule = symbolicCalculation()
    .addLabels([Area.ChainRule, Area.FunctionComposition]);

// L 4.2.3 — Primitive of the reciprocal on the positive half-line
const reciprocalPrimitive = symbolicCalculation()
    .addLabels([Area.Antidifferentiation, Area.DefiniteIntegral, Area.LogarithmicDerivativeIdentity]);

// L 5.1.1 — Judge a reported study
const evaluateStudy = new DatasetPermutationBuilder()
    .addLabels([Area.SamplingDesign, Scope.ObservedDataEvidence, Ability.PlausibilityEvaluation]);

// L 5.1.2 — Conditional probability from a table or tree
const conditionalEstimate = new DatasetPermutationBuilder()
    .addLabels([
        Area.ConditionalProbability, Area.ConditionalRelativeFrequency, Scope.TwoWayTable,
        Ability.ProcedureExecution, Ability.ResultInterpretation
    ]);
const reverseConditioning = new DatasetPermutationBuilder()
    .addLabels([
        Area.ConditionalProbability, Area.TotalProbabilityTheorem, Area.BayesTheorem,
        Scope.FixedLengthJointTrial, Scope.ProbabilityTree, Ability.VisualReception, Ability.ProcedureExecution,
        Ability.ResultInterpretation
    ]);

// L 5.1.3 — Independence of successive stages
const stageIndependence = new DatasetPermutationBuilder()
    .addLabels([
        Area.EventIndependence, Scope.FixedLengthJointTrial, Ability.ProcedureExecution,
        Ability.ConceptClassification
    ]);

// L 5.1.4 — Choose and use a binomial model
const checkBinomialModel = new DatasetPermutationBuilder()
    .addLabels([Area.BinomialDistribution, Ability.ProcedureApplicability]);
const binomialProbability = new DatasetPermutationBuilder()
    .addLabels([Area.BinomialDistribution, Ability.ProcedureExecution, Ability.ResultInterpretation])
    .applyLabelVariants([[Area.ProbabilityMassFunction], [Area.CumulativeDistributionFunction]]);
const binomialSummaries = new DatasetPermutationBuilder()
    .addLabels([
        Area.BinomialDistribution, Area.ExpectedValue, Area.RandomVariableStandardDeviation,
        Ability.ProcedureExecution, Ability.ResultInterpretation
    ]);

// L 5.1.5 — Judge a proposed model from simulated runs
const simulatedModelCheck = new DatasetPermutationBuilder()
    .addLabels([
        Area.ProbabilityModel, Area.SamplingDistribution, Area.SamplingSimulation, Scope.SimulationEvidence,
        Ability.HypothesisValidation
    ]);

// L 5.1.6 — Infer a population quantity from a sample
const inferPopulation = new DatasetPermutationBuilder()
    .addLabels([Area.ParameterEstimation, Area.SimpleRandomSampling, Ability.InductiveReasoning]);

// L 5.2.1 (B1) — Estimate a binomial probability and explain precision
const estimateSuccessProbability = new DatasetPermutationBuilder()
    .addLabels([
        Area.BinomialDistribution, Area.RelativeFrequency, Area.ParameterEstimation, Ability.InductiveReasoning,
        Ability.TextualArticulation
    ]);
const estimatePrecision = new DatasetPermutationBuilder()
    .addLabels([
        Area.BinomialDistribution, Area.ConfidenceInterval, Area.MarginOfError, Ability.ResultInterpretation,
        Ability.TextualArticulation
    ]);

// L 5.2.2 (B2) — Interpret a test decision and its error rates
const interpretTest = new DatasetPermutationBuilder()
    .addLabels([
        Area.HypothesisTest, Area.StatisticalHypotheses, Area.SignificanceLevel, Area.PValue,
        Ability.ResultInterpretation
    ]);
const decisionErrors = new DatasetPermutationBuilder()
    .addLabels([
        Area.HypothesisTest, Area.TypeOneError, Area.TypeTwoError, Area.TestPower, Ability.ResultInterpretation,
        Ability.TextualArticulation
    ]);

// L 5.2.3 — Distinguish variable types and judge normal shape
const variableTypes = new DatasetPermutationBuilder()
    .addLabels([
        Area.RandomVariable, Area.DiscreteProbabilityDistribution, Area.ContinuousProbabilityDistribution,
        Ability.ConceptClassification, Ability.TextualArticulation
    ]);
const assessNormalShape = new DatasetPermutationBuilder()
    .addLabels([Area.EmpiricalDistributionShape, Area.NormalDistribution, Ability.ProcedureApplicability]);

// L 5.2.4 — Normal fits and approximations
const fitNormalModel = new DatasetPermutationBuilder()
    .addLabels([
        Area.ArithmeticMean, Area.DataStandardDeviation, Area.NormalDistribution, Area.ParameterEstimation,
        Ability.ProcedureExecution
    ]);
const normalApproximation = new DatasetPermutationBuilder()
    .addLabels([
        Area.BinomialDistribution, Area.NormalApproximation, Ability.ProcedureApplicability,
        Ability.TextualArticulation
    ]);

export const spec: CompetencyTarget[] = [
    // Numbers and algorithms
    ...toTargets('KMK.AHR12.l1.b3c-solve-quadratic', shared.solveQuadratic()),
    ...toTargets('KMK.AHR12.l1.x7e-transform-system', shared.transformSystem()),
    ...toTargets('KMK.AHR12.l1.e9s-encode-data-matrix', encodeDataMatrix),

    // Measurement
    ...toTargets('KMK.AHR12.l1.c6a-spatial-right-length', spatialPythagoreanLength),
    ...toTargets('KMK.AHR12.l1.r2e-secant-slope', secantSlope),
    ...toTargets('KMK.AHR12.l1.z5g-average-rate', averageRate),
    ...toTargets('KMK.AHR12.l1.z5g-interpret-interval', shared.interpretInterval()),
    ...toTargets('KMK.AHR12.l1.e9d-center', shared.interpretCenter()),
    ...toTargets('KMK.AHR12.l1.e9d-contextual-variation', contextualVariation),
    ...toTargets('KMK.AHR12.l1.a5g-calculate-expectation', calculateExpectation),
    ...toTargets('KMK.AHR12.l1.a5g-interpret-expectation', interpretExpectation),

    // Space and shape
    ...toTargets('KMK.AHR12.l1.e9r-construct-resultant', constructResultant),
    ...toTargets('KMK.AHR12.l1.e9r-combine-components', combineComponents),
    ...toTargets('KMK.AHR12.l1.e9r-construct-multiple', constructMultiple),
    ...toTargets('KMK.AHR12.l1.e9r-scale-components', scaleComponents),

    // Functions
    ...toTargets('KMK.AHR12.l1.p9a-form-model', shared.formModel()),
    ...toTargets('KMK.AHR12.l1.p9a-solve-model', shared.solveModel()),
    ...toTargets('KMK.AHR12.l1.t5y-combine-functions', combineFunctionValues),
    ...toTargets('KMK.AHR12.l1.t5y-compose-functions', composeFunctions),
    ...toTargets('KMK.AHR12.l1.r5p-define-random-variable', defineRandomVariable),
    ...toTargets('KMK.AHR12.l1.r5p-model-distribution', modelDistribution),

    // Data and chance
    ...toTargets('KMK.AHR12.l1.d3a-choose-sampling-frame', shared.chooseSamplingFrame()),
    ...toTargets('KMK.AHR12.l1.d3a-evaluate-study', evaluateStudy),
    ...toTargets('KMK.AHR12.l1.z9a-conditional-estimate', conditionalEstimate),
    ...toTargets('KMK.AHR12.l1.g7x-run-simulation', shared.runSimulation()),
    ...toTargets('KMK.AHR12.l1.g7x-compound-simulation', shared.compoundSimulation()),
    ...toTargets('KMK.AHR12.l1.g7x-simulated-model-check', simulatedModelCheck),
    ...toTargets('KMK.AHR12.l1.x6t-infer-population', inferPopulation),
    ...toTargets('KMK.AHR12.l1.r5q-bell-shape', assessNormalShape),
    ...toTargets('KMK.AHR12.l1.t6v-fit-normal-model', fitNormalModel)
];

const linearEliminationExplanation = defineImplementationPackage({
    id: 'linear-elimination-explanation',
    description:
        'Explain how elimination preserves all solutions and how the final equation determines the ' +
        'remaining steps.',
    generators: [{module: 'planar-linear-systems', strategy: 'expand'}],
    views: [{module: 'elimination-algorithm-explanation', strategy: 'new'}]
});

const calculusLimits = defineImplementationPackage({
    id: 'calculus-limits',
    description: 'Find a derivative or a definite integral by examining the limit of successive approximations.',
    generators: [{module: 'calculus-refinements', strategy: 'new'}],
    views: [
        {module: 'difference-quotient-limit', strategy: 'new'},
        {module: 'rectangle-sum-limit', strategy: 'new'}
    ]
});

const matrixProcessModels = defineImplementationPackage({
    id: 'matrix-process-models',
    description:
        'Represent successive transformations and the reversal of an invertible process with keyed ' +
        'matrices.',
    generators: [{module: 'staged-matrix-processes', strategy: 'new'}],
    views: [
        {module: 'matrix-process-composition', strategy: 'new'},
        {module: 'matrix-process-reversal', strategy: 'new'}
    ]
});

const matrixTransitionProcesses = defineImplementationPackage({
    id: 'matrix-transition-processes',
    description:
        'Predict state probabilities over repeated steps and distinguish limiting behavior from ' +
        'stationarity.',
    generators: [{module: 'finite-state-transitions', strategy: 'new'}],
    views: [
        {module: 'matrix-power-prediction', strategy: 'new'},
        {module: 'limiting-matrix-interpretation', strategy: 'new'},
        {module: 'invariant-distribution-interpretation', strategy: 'new'}
    ]
});

const spatialVectorMeasures = defineImplementationPackage({
    id: 'spatial-vector-measures',
    description:
        'Use spatial coordinates and dot products to determine lengths and angles and explain angle type.',
    generators: [{module: 'spatial-vector-configurations', strategy: 'new'}],
    views: [
        {module: 'displacement-length-compute', strategy: 'new'},
        {module: 'spatial-angle-compute', strategy: 'new'},
        {module: 'interpret-dot-product', strategy: 'new'}
    ]
});

const localRates = defineImplementationPackage({
    id: 'local-rates',
    description:
        'Relate tangent slopes and derivatives to local rates, changes in rate and linear approximations.',
    generators: [{module: 'function-local-rates', strategy: 'new'}],
    views: [
        {module: 'graph-tangent-slope', strategy: 'new'},
        {module: 'instantaneous-rate-calculation', strategy: 'new'},
        {module: 'instantaneous-rate-meaning', strategy: 'new'},
        {module: 'variable-rate-rule', strategy: 'new'},
        {module: 'variable-rate-meaning', strategy: 'new'},
        {module: 'local-linear-meaning', strategy: 'new'}
    ]
});

const integralGeometry = defineImplementationPackage({
    id: 'integral-geometry',
    description:
        'Set up and evaluate integrals for planar areas and volumes of revolution from boundary curves.',
    generators: [{module: 'integral-region-boundaries', strategy: 'new'}],
    views: [
        {module: 'area-between-curves', strategy: 'new'},
        {module: 'x-axis-revolution-volume', strategy: 'new'}
    ]
});

const integralAccumulation = defineImplementationPackage({
    id: 'integral-accumulation',
    description:
        'Connect signed accumulation to a changing quantity and explain the fundamental theorem ' +
        'geometrically.',
    generators: [{module: 'rate-accumulations', strategy: 'new'}],
    views: [
        {module: 'stock-from-rate', strategy: 'new'},
        {module: 'meaning-of-accumulation', strategy: 'new'},
        {module: 'geometric-fundamental-theorem', strategy: 'new'}
    ]
});

const observedQuadraticSpread = defineImplementationPackage({
    id: 'observed-quadratic-spread',
    description: 'Compute and interpret variance and standard deviation for observed measurements.',
    generators: [{module: 'numerical-data', strategy: 'expand'}],
    views: [{module: 'contextual-quadratic-spread', strategy: 'new'}]
});

const discreteLawSpread = defineImplementationPackage({
    id: 'discrete-law-spread',
    description: 'Compute and interpret standard deviation under the probabilities of a discrete law.',
    generators: [{module: 'finite-random-variable', strategy: 'expand'}],
    views: [{module: 'discrete-score-spread', strategy: 'new'}]
});

const spatialSetDistances = defineImplementationPackage({
    id: 'spatial-set-distances',
    description: 'Find the shortest distance between spatial objects and justify when that distance is zero.',
    generators: [{module: 'spatial-distance-configurations', strategy: 'new'}],
    views: [
        {module: 'projection-distance-compute', strategy: 'new'},
        {module: 'shortest-separation-justify', strategy: 'new'}
    ]
});

const geometricCoordinateModels = defineImplementationPackage({
    id: 'geometric-coordinate-models',
    description: 'Choose a Cartesian frame and express a dimensioned figure in coordinates.',
    generators: [{module: 'dimensioned-geometric-scenes', strategy: 'new'}],
    views: [{module: 'assign-cartesian-frame', strategy: 'new'}]
});

const vectorCollinearity = defineImplementationPackage({
    id: 'vector-collinearity',
    description: 'Decide linear dependence of two vectors from their components, including zero components.',
    generators: [{module: 'vector-dependence-pairs', strategy: 'new'}],
    views: [{module: 'classify-vector-dependence', strategy: 'new'}]
});

const vectorShapeAnalysis = defineImplementationPackage({
    id: 'vector-shape-analysis',
    description: 'Use directed edges to recover vertices and test parallelism or perpendicularity in a figure.',
    generators: [{module: 'vector-bounded-figures', strategy: 'new'}],
    views: [
        {module: 'recover-vertex-by-vectors', strategy: 'new'},
        {module: 'verify-edge-relations', strategy: 'new'}
    ]
});

const affineGeometricEquations = defineImplementationPackage({
    id: 'affine-geometric-equations',
    description: 'Write line and plane equations from geometric data and verify the given constraints.',
    generators: [{module: 'affine-geometric-objects', strategy: 'new'}],
    views: [
        {module: 'write-line-parametrization', strategy: 'new'},
        {module: 'write-plane-equation', strategy: 'new'}
    ]
});

const affineGeometricPositions = defineImplementationPackage({
    id: 'affine-geometric-positions',
    description: 'Classify the relative positions of lines and planes from directions and common point sets.',
    generators: [{module: 'affine-object-pairs', strategy: 'new'}],
    views: [{module: 'classify-affine-positions', strategy: 'new'}]
});

const symbolicDifferentiation = defineImplementationPackage({
    id: 'symbolic-differentiation',
    description: 'Differentiate elementary functions and their linear combinations, products and compositions.',
    generators: [{module: 'derivative-expressions', strategy: 'new'}],
    views: [
        {module: 'elementary-derivative', strategy: 'new'},
        {module: 'derivative-linearity', strategy: 'new'},
        {module: 'differentiate-product', strategy: 'new'},
        {module: 'differentiate-composition', strategy: 'new'}
    ]
});

const derivativeBehavior = defineImplementationPackage({
    id: 'derivative-behavior',
    description: 'Use derivatives to justify monotonicity and find local and absolute extrema.',
    generators: [{module: 'derivative-sign-intervals', strategy: 'new'}],
    views: [
        {module: 'derivative-monotonicity', strategy: 'new'},
        {module: 'derivative-local-extrema', strategy: 'new'},
        {module: 'closed-interval-extrema', strategy: 'new'}
    ]
});

const graphicalDifferentiation = defineImplementationPackage({
    id: 'graphical-differentiation',
    description: 'Sketch a derivative from a graph or recover a possible graph from its derivative.',
    generators: [{module: 'function-derivative-graphs', strategy: 'new'}],
    views: [
        {module: 'sketch-derivative-graph', strategy: 'new'},
        {module: 'sketch-primitive-graph', strategy: 'new'}
    ]
});

const symbolicIntegration = defineImplementationPackage({
    id: 'symbolic-integration',
    description:
        'Find and verify primitives and apply them to definite integrals, including the positive ' +
        'reciprocal.',
    generators: [{module: 'elementary-primitives', strategy: 'new'}],
    views: [
        {module: 'antiderivative-family', strategy: 'new'},
        {module: 'integral-via-primitive', strategy: 'new'},
        {module: 'reciprocal-log-primitive', strategy: 'new'}
    ]
});

const reverseTreeConditioning = defineImplementationPackage({
    id: 'reverse-tree-conditioning',
    description: 'Infer an initial branch from a later observation using the full probability tree.',
    generators: [{module: 'two-stage-experiments', strategy: 'new'}],
    views: [{module: 'reverse-tree-conditioning', strategy: 'new'}]
});

const binaryStageIndependence = defineImplementationPackage({
    id: 'binary-stage-independence',
    description: 'Test independence of the two binary stages in a sequential experiment.',
    generators: [{module: 'two-event-probability-model', strategy: 'expand'}],
    views: [{module: 'event-independence-product-test', strategy: 'expand'}]
});

const binomialCountModels = defineImplementationPackage({
    id: 'binomial-count-models',
    description:
        'Check a binomial model, calculate probabilities and summaries, and assess a normal approximation.',
    generators: [{module: 'binomial-counts', strategy: 'new'}],
    views: [
        {module: 'binomial-model-choice', strategy: 'new'},
        {module: 'binomial-event-probability', strategy: 'new'},
        {module: 'binomial-count-summaries', strategy: 'new'},
        {module: 'normal-approximation-conditions', strategy: 'new'}
    ]
});

const binomialEstimation = defineImplementationPackage({
    id: 'binomial-estimation',
    description:
        'Estimate a binomial success probability and justify uncertainty and precision at fixed confidence.',
    generators: [{module: 'binomial-samples', strategy: 'new'}],
    views: [
        {module: 'justify-binomial-estimate', strategy: 'new'},
        {module: 'binomial-interval-precision', strategy: 'new'}
    ]
});

const testDecisionAccuracy = defineImplementationPackage({
    id: 'test-decision-accuracy',
    description: 'Interpret a hypothesis test and explain its error probabilities and power.',
    generators: [{module: 'hypothesis-test-reports', strategy: 'new'}],
    views: [
        {module: 'interpret-test-decision', strategy: 'new'},
        {module: 'explain-test-errors', strategy: 'new'}
    ]
});

const randomVariableTypes = defineImplementationPackage({
    id: 'random-variable-types',
    description: 'Distinguish a countable law from a continuous model even when observations are rounded.',
    generators: [{module: 'contrasting-random-variables', strategy: 'new'}],
    views: [{module: 'classify-random-variables', strategy: 'new'}]
});

// Keep shared TODOs under their original package until the complete tasks can be matched.
export const implementationTodos: ImplementationTodo[] = [
    // Numbers and algorithms
    ...toImplementationTodos('KMK.AHR12.l1.b3c-compare-methods',
        shared.compareMethods(), packages.linearEquationMethods,
        'For the given equation, required accuracy and available grid, recommend a method and justify how ' +
        'another would differ in precision or effort.'),
    ...toImplementationTodos('KMK.AHR12.l1.b3c-compare-quadratic-methods',
        shared.compareQuadraticMethods(), packages.quadraticEquationMethods,
        'Weigh trial, graph and algebra using the supplied quadratic equation, precision and available ' +
        'resources. Recommend an approach and justify its efficiency and reliability against an ' +
        'alternative.'),
    ...toImplementationTodos('KMK.AHR12.l1.b3c-compare-system-methods',
        shared.compareSystemMethods(), packages.linearSystemMethods,
        'Weigh trial, graph and algebra using the supplied pair of linear equations, precision and ' +
        'available resources. Recommend an approach and justify its efficiency and reliability against an ' +
        'alternative.'),
    ...toImplementationTodos('KMK.AHR12.l1.x7e-explain-elimination',
        explainElimination, linearEliminationExplanation,
        'Given a trace, describe the choice of pivot, why each replacement preserves the joint solutions, ' +
        'what the last equation establishes and how to recover all unknowns. Explain the outcome if the ' +
        'last line is an identity or contradiction.'),
    ...toImplementationTodos('KMK.AHR12.l1.q9d-limit-derivative', derivativeFromLimit, calculusLimits,
        'For a smooth rule at a marked input, form the quotient for nonzero h. Show what it approaches as h ' +
        'tends to zero and identify the derivative.'),
    ...toImplementationTodos('KMK.AHR12.l1.q9d-limit-integral', integralFromLimit, calculusLimits,
        'Display a family of equal-width partitions with sample heights. Form the signed rectangle sum and ' +
        'use its limiting value as the width shrinks to determine the integral.'),
    ...toImplementationTodos('KMK.AHR12.l1.e5p-model-product', modelProduct, matrixProcessModels,
        'Translate the item-to-component and component-to-material requirements into keyed matrices. Give ' +
        'the correctly ordered product and explain the material requirement represented by an output entry, ' +
        'with units.'),
    ...toImplementationTodos('KMK.AHR12.l1.e5p-model-inverse', reverseMatrixProcess, matrixProcessModels,
        'From a mixing or production description and known outputs, set up the forward rule. State why it ' +
        'can be reversed, place the inverse on the correct side to recover the input and explain the ' +
        'recovered quantities in context.'),
    ...toImplementationTodos('KMK.AHR12.l1.d6g-iterate-transition',
        iterateTransition, matrixTransitionProcesses,
        'Use a labeled one-step matrix P and initial probability row u. Form the required power Pⁿ, ' +
        'calculate uPⁿ, and explain a selected state probability after n transitions.'),
    ...toImplementationTodos('KMK.AHR12.l1.t7q-interpret-limit',
        interpretLimitingMatrix, matrixTransitionProcesses,
        'Read a supplied entrywise limit of Pⁿ. Explain a cell as a limiting transition probability ' +
        'conditional on the start, then compare two rows to decide if the long-run distribution depends on ' +
        'the initial state.'),
    ...toImplementationTodos('KMK.AHR12.l1.t7q-interpret-invariant',
        interpretStationaryDistribution, matrixTransitionProcesses,
        'Given uP = u with state names and shares, explain what remains constant after each step and how ' +
        'individuals can still change state. For a two-state swap, interpret the fixed half-and-half ' +
        'distribution even though the powers alternate.'),

    // Measurement
    ...toImplementationTodos('KMK.AHR12.l1.c6a-displacement-length', displacementLength, spatialVectorMeasures,
        'Give both endpoint triples. Require the displacement components and the positive square root of ' +
        'the displacement dotted with itself. Show the resulting distance.'),
    ...toImplementationTodos('KMK.AHR12.l1.c6a-spatial-angle', spatialAngle, spatialVectorMeasures,
        'Supply three points in space and mark the vertex. Use the dot product divided by both lengths or ' +
        'compute the three side lengths and use the cosine law. Recover the included angle in degrees.'),
    ...toImplementationTodos('KMK.AHR12.l1.r2e-tangent-slope', tangentSlope, localRates,
        'Read two convenient points on the drawn tangent at the marked contact. Use the scales to give its ' +
        'signed rise over run and relate that slope to the curve there.'),
    ...toImplementationTodos('KMK.AHR12.l1.z5g-instantaneous-rate', instantaneousRate, localRates,
        'Find the derivative of the quantity and evaluate it at the given input. Show the resulting signed ' +
        'rate with units.'),
    ...toImplementationTodos('KMK.AHR12.l1.z5g-interpret-local', interpretInstantaneousRate(), localRates,
        'Given a contextual quantity and a derivative value at one input, explain its sign and magnitude in ' +
        'output units per input unit at that instant.'),
    ...toImplementationTodos('KMK.AHR12.l1.q3h-bounded-area', boundedArea, integralGeometry,
        'Find the intersections that bound the region. Set up and evaluate upper minus lower integrals, ' +
        'splitting wherever the order changes. Report the nonnegative area.'),
    ...toImplementationTodos('KMK.AHR12.l1.f4r-recover-stock', recoverStock, integralAccumulation,
        'Use the fixed start time to integrate the given rate up to the requested endpoint. Add the signed ' +
        'change to the starting quantity and report the resulting amount in its units.'),
    ...toImplementationTodos('KMK.AHR12.l1.e9d-quadratic-spread', quadraticSpread, observedQuadraticSpread,
        'Show the deviations from the observed mean, divide the sum of squares by the number of ' +
        'observations and take the square root. Explain the squared units of variance and the original ' +
        'units of standard deviation.'),
    ...toImplementationTodos('KMK.AHR12.l1.a5g-discrete-deviation',
        discreteStandardDeviation, discreteLawSpread,
        'Use the displayed masses to weight the squared distances from the expected value, sum and take the ' +
        'square root. Interpret the spread of a single score about its expectation in score units.'),
    ...toImplementationTodos('KMK.AHR12.l1.g3c-point-distance', distanceFromPoint, spatialSetDistances,
        'Use the point coordinates and the given equation to find the perpendicular foot, check incidence ' +
        'and compute the coordinate distance to it. A point on the object projects to itself.'),
    ...toImplementationTodos('KMK.AHR12.l1.g3c-object-distance', distanceBetweenObjects, spatialSetDistances,
        'Give two equations. Find a shared point to certify zero distance or find a closest pair, compute ' +
        'its separation and justify minimality by perpendicularity to both objects. For skew lines solve ' +
        'for both feet.'),
    ...toImplementationTodos('KMK.AHR12.l1.h2b-revolved-volume', revolvedVolume, integralGeometry,
        'For a marked region on one side of the x-axis, express outer and inner radii as distances to that ' +
        'axis. Integrate the cross-sectional area π(R² − r²), with r = 0 for disks.'),

    // Space and shape
    ...toImplementationTodos('KMK.AHR12.l1.a9h-coordinate-model', coordinateModel, geometricCoordinateModels,
        'From a dimensioned figure without axes, specify an origin, perpendicular axes, their directions ' +
        'and scale. Give consistent ordered pairs or triples for the marked points. Accept equivalent ' +
        'frames.'),
    ...toImplementationTodos('KMK.AHR12.l1.e9r-collinearity', testCollinearity, vectorCollinearity,
        'Test whether one vector is a scalar multiple of the other. Give a common factor or show ' +
        'incompatible component conditions and conclude dependence or independence. Account for zero ' +
        'components and state the convention for a zero vector.'),
    ...toImplementationTodos('KMK.AHR12.l1.g4p-interpret-dot-product',
        interpretDotProduct, spatialVectorMeasures,
        'Supply two positive magnitudes and a dot product strictly between the negative and positive ' +
        'products of the magnitudes. Relate its sign to the cosine of the included angle and explain the ' +
        'acute, perpendicular or obtuse case.'),
    ...toImplementationTodos('KMK.AHR12.l1.g2p-reconstruct-vertex', reconstructVertex, vectorShapeAnalysis,
        'Use the marked edge directions, ratios and a known vertex. Compose a route from directed edges, ' +
        'combine scaled vectors and calculate the missing coordinates. Check that the result satisfies the ' +
        'shape constraints.'),
    ...toImplementationTodos('KMK.AHR12.l1.g2p-test-edges', testEdges, vectorShapeAnalysis,
        'Build both edge vectors from the vertex coordinates. Justify a parallelism decision for distinct ' +
        'supporting lines by proportionality or a right-angle decision for incident edges by their dot ' +
        'product.'),
    ...toImplementationTodos('KMK.AHR12.l1.x4u-line-equation', lineEquation, affineGeometricEquations,
        'Use the two points to form a nonzero direction vector and supply a point plus a real parameter ' +
        'times that direction. Check both points and allow equivalent parametrizations.'),
    ...toImplementationTodos('KMK.AHR12.l1.x4u-plane-equation', planeEquation, affineGeometricEquations,
        'Give a base point with two independent directions and two free real parameters, or use the ' +
        'supplied nonzero normal to write a point-normal equation. Check the givens in the resulting plane.'),
    ...toImplementationTodos('KMK.AHR12.l1.x4u-line-positions', classifyLines, affineGeometricPositions,
        'Compare the directions and solve for common points. Use the resulting point set to justify ' +
        'coincidence, parallelism, a single intersection or skewness. Distinguish disjoint parallel and ' +
        'skew lines by their directions.'),
    ...toImplementationTodos('KMK.AHR12.l1.s4q-plane-positions', classifyWithPlane, affineGeometricPositions,
        'Use the equations to determine the common point set. Distinguish no points, a single point or the ' +
        'whole line for line–plane pairs, and no points, a line or equal point sets for plane pairs. ' +
        'Justify the classification.'),

    // Functions
    ...toImplementationTodos('KMK.AHR12.l1.p9a-predict-quantity',
        shared.predictQuantity(), packages.linearContextApplication,
        'Use a stated input inside the model interval. Evaluate the rule and explain the result with units ' +
        'and sign in the situation.'),
    ...toImplementationTodos('KMK.AHR12.l1.p9a-recover-input',
        shared.recoverFunctionInput(), packages.linearContextApplication,
        'Identify the required output from the situation. Work backward from a stated nonconstant rule, ' +
        'verify the input lies in the model interval and explain its meaning with units.'),
    ...toImplementationTodos('KMK.AHR12.l1.p9a-model-inverse',
        shared.modelInverse(), packages.inverseProportionalApplications,
        'Choose the quantities and admissible values. Derive a fixed-product equation from constraints such ' +
        'as a fixed route and a new speed. Solve and report the time with units.'),
    ...toImplementationTodos('KMK.AHR12.l1.p9a-model-periodic',
        shared.modelPeriodic(), packages.digitalSineModel,
        'Read the peak displacement and period of motion starting at equilibrium. Enter the sine rule in ' +
        'radians, set a graph window spanning two cycles and use the trace to check a peak and interpret a ' +
        'later displacement.'),
    ...toImplementationTodos('KMK.AHR12.l1.s6a-interpret-local', interpretInstantaneousRate(), localRates,
        'Given a contextual quantity and a derivative value at one input, explain its sign and magnitude in ' +
        'output units per input unit at that instant.'),
    ...toImplementationTodos('KMK.AHR12.l1.z3c-rate-rule', rateRule, localRates,
        'From a quantity rule in context, write the instantaneous rate as a function of the input. Specify ' +
        'its domain and units so that the rule works at every admissible interior input.'),
    ...toImplementationTodos('KMK.AHR12.l1.z3c-rate-behavior', rateBehavior, localRates,
        'Use signs, zeros and changes in rate magnitude over the displayed interval to explain when the ' +
        'original quantity gains, loses or changes fastest. Distinguish the level from its rate.'),
    ...toImplementationTodos('KMK.AHR12.l1.s3p-elementary-derivatives',
        elementaryDerivatives, symbolicDifferentiation,
        'Differentiate a supplied elementary rule on its real differentiability domain. Include linear, ' +
        'quadratic and reciprocal powers, simple exponentials and uncomposed sine or cosine in radians.'),
    ...toImplementationTodos('KMK.AHR12.l1.s3p-derivative-linearity',
        derivativeLinearity, symbolicDifferentiation,
        'Show how differentiation distributes over a sum while the fixed multipliers remain unchanged. ' +
        'Evaluate the individual derivatives and combine the terms on their common domain.'),
    ...toImplementationTodos('KMK.AHR12.l1.q4u-product-rule', productRule, symbolicDifferentiation,
        'Identify each factor and its derivative, display both product terms with the correct ' +
        'undifferentiated partner and give the resulting derivative.'),
    ...toImplementationTodos('KMK.AHR12.l1.t9y-monotonicity', determineMonotonicity, derivativeBehavior,
        'Locate the sign boundaries of the derivative and justify the intervals of increase or decrease ' +
        'from the signs throughout those intervals. Account for an isolated zero with unchanged sign.'),
    ...toImplementationTodos('KMK.AHR12.l1.t9y-local-extrema', localExtrema, derivativeBehavior,
        'Locate critical inputs in the interior, inspect the derivative sign on each side and give the ' +
        'location, value and type of each local extremum. Explain any rejected candidate.'),
    ...toImplementationTodos('KMK.AHR12.l1.t9y-absolute-extrema', absoluteExtrema, derivativeBehavior,
        'Use the derivative to find all interior critical points. Compare their values with both endpoints ' +
        'to identify the maximum and minimum values and all attaining inputs.'),
    ...toImplementationTodos('KMK.AHR12.l1.s5a-sketch-derivative', sketchDerivative, graphicalDifferentiation,
        'Estimate tangent slopes at reference inputs. Sketch the derivative with the correct signs, zeros ' +
        'and relative magnitudes and omit inputs where no finite derivative exists.'),
    ...toImplementationTodos('KMK.AHR12.l1.s5a-recover-graph', recoverGraph, graphicalDifferentiation,
        'Read derivative signs, zeros and magnitudes to draw a possible function. Preserve compatible ' +
        'slopes and turning behavior and allow vertical translations unless a point is given.'),
    ...toImplementationTodos('KMK.AHR12.l1.f3h-interpret-accumulation',
        interpretAccumulation, integralAccumulation,
        'Explain how a rate integrated over the given interval changes the quantity and why negative ' +
        'contributions subtract. State when the integral alone supplies the final stock and when the ' +
        'initial amount must be added.'),
    ...toImplementationTodos('KMK.AHR12.l1.h4z-geometric-fundamental-theorem',
        geometricFundamentalTheorem, integralAccumulation,
        'Explain why the signed change in accumulated area divided by the strip width approaches the local ' +
        'height as the width shrinks. Deduce A′ = f and use the constant difference between primitives to ' +
        'explain F(b) − F(a).'),
    ...toImplementationTodos('KMK.AHR12.l1.b4c-find-primitives', findPrimitives, symbolicIntegration,
        'Recover a primitive for the supplied function, give the arbitrary constant and check the ' +
        'derivative on the specified interval.'),
    ...toImplementationTodos('KMK.AHR12.l1.b4c-evaluate-integral', evaluateIntegral, symbolicIntegration,
        'Produce a valid primitive, evaluate it at both endpoints in the indicated order and report the ' +
        'signed difference. Show why the arbitrary constant cancels.'),
    ...toImplementationTodos('KMK.AHR12.l1.e4g-local-linearization', localLinearization, localRates,
        'Explain why f(a) + f′(a)h predicts f(a + h) for small h. Identify the derivative as the ' +
        'coefficient of the local change and explain why the same line need not describe distant inputs.'),
    ...toImplementationTodos('KMK.AHR12.l1.a6r-chain-rule', chainRule, symbolicDifferentiation,
        'Identify the inner and outer functions. Evaluate the outer derivative at the inner value and ' +
        'multiply by the inner derivative, observing the domain.'),
    ...toImplementationTodos('KMK.AHR12.l1.r3s-reciprocal-primitive', reciprocalPrimitive, symbolicIntegration,
        'Find a primitive of 1/x on x > 0 and use it to integrate between two positive endpoints. Verify ' +
        'that differentiating ln x gives 1/x.'),

    // Data and chance
    ...toImplementationTodos('KMK.AHR12.l1.d3a-design-study',
        shared.designStudy(), packages.studyInstrumentDesign,
        'Specify a population and sampling rule. Write a neutral item with response categories or specify ' +
        'an instrument, unit and measurement procedure. Show how to record each observation to answer the ' +
        'question.'),
    ...toImplementationTodos('KMK.AHR12.l1.z9a-reverse-conditioning',
        reverseConditioning, reverseTreeConditioning,
        'Read the priors and conditional branch probabilities. Sum the products for all paths to the ' +
        'observation. Divide the selected joint probability by that positive total and interpret the ' +
        'resulting probability of the initial branch.'),
    ...toImplementationTodos('KMK.AHR12.l1.d6x-stage-independence', stageIndependence, binaryStageIndependence,
        'Identify one event per stage, calculate the product of the marginal probabilities and compare it ' +
        'with their joint probability. Classify cases with and without independence.'),
    ...toImplementationTodos('KMK.AHR12.l1.f4f-binomial-model', checkBinomialModel, binomialCountModels,
        'Check a fixed number of trials, two outcomes per trial, independence and a constant success ' +
        'probability. Identify n and p for the valid case and explain the failed condition for the other.'),
    ...toImplementationTodos('KMK.AHR12.l1.f4f-binomial-probability', binomialProbability, binomialCountModels,
        'Translate a question about n independent trials with fixed success chance into a count event. ' +
        'Evaluate the mass at the requested count or add masses through the inclusive threshold. Interpret ' +
        'the resulting probability.'),
    ...toImplementationTodos('KMK.AHR12.l1.f4f-binomial-summaries', binomialSummaries, binomialCountModels,
        'Obtain the mean np and standard deviation from the square root of np(1-p). Interpret both in ' +
        'numbers of successes and compare an observed count with that scale.'),
    ...toImplementationTodos('KMK.AHR12.l1.g7x-compare-runs',
        shared.compareRuns(), packages.simulationRunDecision,
        'Use pooled hits and valid trial totals to decide whether an event looks more likely than a stated ' +
        'benchmark. Explain the effect of variation across runs.'),
    ...toImplementationTodos('KMK.AHR12.l1.f9p-estimate-success-probability',
        estimateSuccessProbability, binomialEstimation,
        'Use the success count and trial total to estimate p by the observed fraction. Explain why ' +
        'independent trials with the same unknown p support that estimate and why another sample can ' +
        'differ.'),
    ...toImplementationTodos('KMK.AHR12.l1.f9p-estimate-precision', estimatePrecision, binomialEstimation,
        'Use the sample counts, confidence level and interval endpoints to interpret repeated-sampling ' +
        'coverage. Compare distances from estimates to endpoints at fixed confidence and justify how the ' +
        'data affect precision.'),
    ...toImplementationTodos('KMK.AHR12.l1.s4c-interpret-test', interpretTest, testDecisionAccuracy,
        'Interpret the tail probability under the stated null hypothesis. Compare it with the prespecified ' +
        'level and explain rejection or failure to reject in context without claiming certainty.'),
    ...toImplementationTodos('KMK.AHR12.l1.s4c-decision-errors', decisionErrors, testDecisionAccuracy,
        'Relate a false rejection to the null case and a missed effect to the stated alternative. Explain ' +
        'how the corresponding conditional error rates and the complement of the second rate describe the ' +
        'limits of the decision.'),
    ...toImplementationTodos('KMK.AHR12.l1.r5q-variable-types', variableTypes, randomVariableTypes,
        'Identify the random quantity in each situation. Contrast countable values carrying positive ' +
        'probability with a continuous model where probabilities attach to intervals and each single value ' +
        'has probability zero. Explain why recording to a fixed precision can obscure this difference.'),
    ...toImplementationTodos('KMK.AHR12.l1.t6v-normal-approximation', normalApproximation, binomialCountModels,
        'Relate the symmetry and concentration of the displayed count probabilities to n and p. Use the ' +
        'supplied adequacy criterion on expected successes and failures to justify where a normal ' +
        'approximation is reasonable and where skew persists.')
];

const orderedTupleNotation = defineOntologyPackage({
    id: 'ordered-tuple-notation',
    description: 'Express keyed data as ordered finite records under MathematicalNotation.',
    changes: [{dimension: 'Area', entities: ['OrderedTupleNotation']}]
});

const naturalExponentialBase = defineOntologyPackage({
    id: 'natural-exponential-base',
    description: 'Constrain exponential and logarithmic functions to base e under NumericPowers.',
    changes: [{dimension: 'Scope', entities: ['NaturalExponentialBase']}]
});

export const ontologyTodos: OntologyTodo[] = [
    toOntologyTodo('KMK.AHR12.l1.e9s', 'Encode a situation as an ordered tuple', orderedTupleNotation,
        'Write the counts in a stated category order, preserving repeated values and zeros. Position carries ' +
        'meaning without assuming coordinate axes, a vector basis or a matrix.'),
    toOntologyTodo('KMK.AHR12.l1.r3s', 'Use the inverse laws for ln and exp', naturalExponentialBase,
        'Recover inputs using ln(exp t) = t for real t and exp(ln u) = u for positive u. An arbitrary ' +
        'inverse pair cannot guarantee the natural base.')
];

export const beyondScope: BeyondScopeEntry[] = [];

// The existing ESA and MSA groups for center and simple simulation are extended in secondary-msa.ts.
export const equivalentTargets: TargetEquivalence[] = [
    {
        targets: ['KMK.MSA22.im.h9r-solve-quadratic', 'KMK.AHR12.l1.b3c-solve-quadratic'],
        reason: 'Both require choosing and justifying a method from the quadratic form and finding all real ' +
        'solutions. Comparing efficiency for a given accuracy is separate.'
    },
    {
        targets: ['KMK.MSA22.im.h9r-transform-system', 'KMK.AHR12.l1.x7e-transform-system'],
        reason: 'Both solve two linear equations by substitution or elimination, including dependent and ' +
        'inconsistent systems. Explaining the whole algorithm is separate.'
    },
    {
        targets: ['KMK.MSA22.im.c6d-form-model', 'KMK.AHR12.l1.p9a-form-model'],
        reason: 'Both construct an affine, quadratic or exponential rule for a dependent quantity from the ' +
        'same contextual data. Prediction and inversion are separate.'
    },
    {
        targets: ['KMK.MSA22.im.c6d-solve-model', 'KMK.AHR12.l1.p9a-solve-model'],
        reason: 'Both model an area or growth threshold, solve for admissible inputs and interpret the ' +
        'result. Constructing a rule alone is insufficient.'
    },
    {
        targets: ['KMK.MSA22.im.b4t-interpret-interval', 'KMK.AHR12.l1.z5g-interpret-interval'],
        reason: 'Both interpret signed average change per input unit over an interval. Computing a rate and ' +
        'interpreting a derivative at a point are separate.'
    },
    {
        targets: ['KMK.MSA22.im.u7c-choose-sampling-frame', 'KMK.AHR12.l1.d3a-choose-sampling-frame'],
        reason: 'Both judge which sampling frame represents the stated population and explain the effect of ' +
        'omissions. Designing the full study is separate.'
    },
    {
        targets: ['KMK.MSA22.im.e2q-compound-simulation', 'KMK.AHR12.l1.g7x-compound-simulation'],
        reason: 'Both decode complete compound trials from random digits, apply the stopping rule and ' +
        'estimate the event probability. Single draws use a different task.'
    }
];
