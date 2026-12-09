import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {toTargets} from '../../lib/dataset-permutation-builder.ts';
import type {
    BeyondScopeEntry,
    CompetencyTarget,
    ImplementationTodo,
    OntologyTodo,
    TargetEquivalence
} from '../../types/ml-engine.ts';

const functionFeatures = [
    [Area.FunctionZeros],
    [Area.FunctionValueAtZero],
    [Area.FunctionMonotonicity],
    [Area.FunctionSign],
    [Area.FunctionExtrema],
    [Area.FunctionSymmetry],
    [Area.FunctionEndBehavior],
    [Area.FunctionPeriodicity]
];

const rateSources = [[Scope.SymbolicAlgebraicRepresentation], [Scope.TabularAlgebraicRepresentation]];

const graphingTechnology = [[], [Scope.DigitalGraphingTool]];

const representations = [
    Scope.GraphicalAlgebraicRepresentation, Scope.SymbolicAlgebraicRepresentation,
    Scope.TabularAlgebraicRepresentation, Scope.VerbalAlgebraicRepresentation
];
const representationPairs = representations.flatMap((first, index) =>
    representations.slice(index + 1).map(second => [first, second])
);

const classifySetCorrespondenceBuilder = new DatasetPermutationBuilder().addLabels([
    Area.FunctionCorrespondence, Area.FunctionDomain, Area.FunctionCodomain, Ability.ConceptClassification
]);

const readFunctionNotationBuilder = new DatasetPermutationBuilder().addLabels([
    Area.NumericFunction, Scope.SymbolicAlgebraicRepresentation, Ability.Interpretation,
    Area.FunctionNotation
]);

const graphAsEquationBuilder = new DatasetPermutationBuilder().addLabels([
    Area.NumericFunction, Area.OrderedCoordinatePair, Area.Equation, Area.RelationSatisfaction,
    Scope.SymbolicAlgebraicRepresentation, Scope.GraphicalAlgebraicRepresentation,
    Scope.CartesianCoordinateSystem, Ability.Interpretation, Ability.VisualReception,
    Area.FunctionNotation
]);

const identifyDomainAndRangeBuilder = new DatasetPermutationBuilder().addLabels([
    Area.NumericFunction, Area.FunctionDomain, Area.FunctionRange, Ability.InformationExtraction
]);

const writeFunctionNotationBuilder = new DatasetPermutationBuilder().addLabels([
    Area.NumericFunction, Scope.SymbolicAlgebraicRepresentation, Ability.Formalization,
    Area.FunctionNotation
]);

const evaluateFunctionBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Area.FunctionDomain, Ability.ProcedureExecution, Area.FunctionNotation
    ])
    .applyLabelVariants([
        [Scope.SymbolicAlgebraicRepresentation, Area.NumericSubstitution],
        [Scope.TabularAlgebraicRepresentation],
        [Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem]
    ]);

const interpretFunctionStatementBuilder = new DatasetPermutationBuilder().addLabels([
    Area.NumericFunction, Scope.SymbolicAlgebraicRepresentation, Ability.TextualReception,
    Ability.Interpretation, Area.FunctionNotation
]);

const sequenceAsFunctionBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Area.FunctionDomain, Ability.Interpretation
    ])
    .applyLabelVariants([[Area.Sequence], [Area.RecursiveSequence]]);

const interpretKeyFeaturesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Ability.Interpretation, Ability.TextualReception
    ])
    .applyLabelVariants(functionFeatures)
    .applyLabelVariants([
        [Scope.GraphicalAlgebraicRepresentation],
        [Scope.TabularAlgebraicRepresentation]
    ]);

const sketchContextualFeaturesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Scope.VerbalAlgebraicRepresentation,
        Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem,
        Ability.TextualReception, Ability.VisualArticulation
    ])
    .applyLabelVariants(functionFeatures);

const relateDomainToGraphBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Area.FunctionDomain, Scope.GraphicalAlgebraicRepresentation,
        Scope.CartesianCoordinateSystem, Ability.Interpretation, Ability.VisualReception
    ])
    .applyLabelVariants([[], [Ability.TextualReception]]);

const calculateAverageRateBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Area.AverageRateOfChange, Ability.ProcedureExecution
    ])
    .applyLabelVariants(rateSources);

const interpretAverageRateBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Area.AverageRateOfChange, Ability.ResultInterpretation,
        Ability.TextualReception
    ])
    .applyLabelVariants(rateSources);

const estimateRateFromGraphBuilder = new DatasetPermutationBuilder().addLabels([
    Area.NumericFunction, Area.AverageRateOfChange, Area.NumericApproximation,
    Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem, Ability.ProcedureExecution,
    Ability.VisualReception
]);

const graphLinearQuadraticBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Area.FunctionZeros, Area.FunctionValueAtZero, Scope.SymbolicAlgebraicRepresentation,
        Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem,
        Ability.VisualArticulation
    ])
    .applyLabelVariants([
        [Area.AffineExpressionDependence, Area.LineGraphing],
        [Area.QuadraticExpressionDependence, Area.FunctionExtrema]
    ])
    .applyLabelVariants(graphingTechnology);

const graphRootFunctionsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Area.Root, Area.RootIndex, Area.FunctionDomain,
        Scope.SymbolicAlgebraicRepresentation, Scope.GraphicalAlgebraicRepresentation,
        Scope.CartesianCoordinateSystem, Ability.VisualArticulation
    ])
    .applyLabelVariants(graphingTechnology);

const graphPiecewiseFunctionsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.PiecewiseFunction, Scope.SymbolicAlgebraicRepresentation,
        Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem,
        Ability.VisualArticulation
    ])
    .applyLabelVariants([
        [Area.NumericFunction, Area.BranchCondition],
        [Area.NumericFunction, Area.BranchCondition, Area.Constant],
        [Area.AbsoluteValueFunction]
    ])
    .applyLabelVariants(graphingTechnology);

const graphPolynomialFunctionsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Area.PolynomialExpressionDependence, Area.FunctionEndBehavior,
        Scope.SymbolicAlgebraicRepresentation, Scope.GraphicalAlgebraicRepresentation,
        Scope.CartesianCoordinateSystem, Ability.VisualArticulation
    ])
    .applyLabelVariants([[], [Area.FunctionZeros]])
    .applyLabelVariants(graphingTechnology);

const graphRationalFunctionsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Area.RationalExpressionDependence, Area.FunctionEndBehavior,
        Scope.SymbolicAlgebraicRepresentation, Scope.GraphicalAlgebraicRepresentation,
        Scope.CartesianCoordinateSystem, Ability.VisualArticulation
    ])
    .applyLabelVariants([[], [Area.FunctionZeros, Area.FunctionAsymptotes]])
    .applyLabelVariants(graphingTechnology);

const graphExponentialLogarithmicBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.FunctionZeros, Area.FunctionValueAtZero, Area.FunctionEndBehavior, Scope.SymbolicAlgebraicRepresentation,
        Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem,
        Ability.VisualArticulation
    ])
    .applyLabelVariants([
        [Area.NumericFunction, Area.ExponentialExpressionDependence],
        [Area.LogarithmicFunction]
    ])
    .applyLabelVariants(graphingTechnology);

const graphTrigonometricOscillationBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.FunctionPeriodicity, Area.OscillationParameters, Scope.SymbolicAlgebraicRepresentation,
        Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem,
        Ability.VisualArticulation
    ])
    .applyLabelVariants([[Area.Sine], [Area.Cosine]])
    .applyLabelVariants(graphingTechnology);

const factorQuadraticToInterpretZerosBuilder = new DatasetPermutationBuilder().addLabels([
    Area.QuadraticExpressionDependence, Area.AlgebraicFactorization, Area.FunctionZeros,
    Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution, Ability.ResultInterpretation,
    Ability.TextualReception
]);

const completeSquareToInterpretVertexBuilder = new DatasetPermutationBuilder().addLabels([
    Area.QuadraticExpressionDependence, Area.CompletingSquare, Area.FunctionExtrema,
    Area.FunctionSymmetry, Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution,
    Ability.ResultInterpretation, Ability.TextualReception
]);

const interpretExponentialFormsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ExponentialRewriting, Area.ExponentialExpressionDependence, Area.ExponentLaws,
        Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution, Ability.Interpretation
    ])
    .applyLabelVariants([[], [Scope.FractionExponent]]);

const compareRepresentedFunctionsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Ability.Interpretation
    ])
    .applyLabelVariants([
        [Area.NumericFunction, Area.AverageRateOfChange],
        [Area.NumericFunction, Area.QuadraticExpressionDependence, Area.FunctionExtrema],
        [Area.NumericFunction, Area.PolynomialExpressionDependence, Area.FunctionZeros],
        [Area.NumericFunction, Area.ExponentialExpressionDependence, Area.FunctionMonotonicity],
        [Area.NumericFunction, Area.RationalExpressionDependence, Area.FunctionAsymptotes],
        [Area.TrigonometricFunction, Area.FunctionPeriodicity]
    ])
    .applyLabelVariants(representationPairs);

export const spec: CompetencyTarget[] = [
    ...toTargets(
        'F-IF.A.1-read-function-notation',
        readFunctionNotationBuilder,
        'Distinguish f, the function, from f(x), its output for the argument x. Ask the learner to'
        + ' explain that distinction using a displayed correspondence.'
    ),
    ...toTargets(
        'F-IF.A.1-identify-domain-and-range',
        identifyDomainAndRangeBuilder,
        'Show a finite numeric correspondence. Ask for the set of admitted inputs and the set of'
        + ' attained outputs. Include repeated outputs, so the range has fewer elements than the'
        + ' domain.'
    ),
    ...toTargets(
        'F-IF.A.2-write-function-notation',
        writeFunctionNotationBuilder,
        'Translate the statement into an equality such as h(3) = 8, putting the input and output in'
        + ' their proper positions.'
    ),
    ...toTargets(
        'F-IF.A.3-sequence-as-function',
        sequenceAsFunctionBuilder,
        'Ask why the sequence gives a function, what f(n) denotes, and which integers belong to the'
        + ' domain. Include non-integer or repeated term values to distinguish terms from indices.'
    ),
    ...toTargets(
        'F-IF.C.8b-interpret-exponential-forms',
        interpretExponentialFormsBuilder,
        'Rewrite to expose a factor per stated interval. Explain what the new form reveals, classify'
        + ' growth or decay, and report the percent rate of change in the source’s examples. The'
        + ' fraction-exponent variant covers rescaled times such as t/10.'
    ),
    ...toTargets(
        'F-IF.C.7c-graph-polynomial-functions',
        graphPolynomialFunctionsBuilder,
        'Construct the graph with appropriate tails. When suitable factors are available, locate the'
        + ' zeros and show contact or crossing where multiplicity supplies that information.'
    ),
    ...toTargets(
        'F-IF.C.7e-graph-trigonometric-oscillation',
        graphTrigonometricOscillationBuilder,
        'Construct a labeled cycle with a repeated reference point. Mark the midline, vertical'
        + ' amplitude and one fundamental period.'
    ),
    ...toTargets(
        'F-IF.A.2-evaluate-function',
        evaluateFunctionBuilder,
        'Ask for f(a). The worked answer shows the numerical substitution or locates the appropriate'
        + ' entry or point and reports its output.'
    ),
    ...toTargets(
        'F-IF.A.2-interpret-function-statement',
        interpretFunctionStatementBuilder,
        'Read the scenario and explain a statement such as T(3) = 12 in words, specifying which'
        + ' quantity has which value, with units.'
    ),
    ...toTargets(
        'F-IF.B.5-relate-domain-to-graph',
        relateDomainToGraphBuilder,
        'Relate plotted inputs, gaps or endpoints to a domain, and explain any further restrictions'
        + ' imposed by the quantities. For engine counts, show discrete points at meaningful integers.'
    ),
    ...toTargets(
        'F-IF.B.6-calculate-average-rate',
        calculateAverageRateBuilder,
        'Obtain both endpoint values and form the signed quotient (f(b) − f(a))/(b − a). A'
        + ' successful response gives the quotient for the specified interval.'
    ),
    ...toTargets(
        'F-IF.B.6-interpret-average-rate',
        interpretAverageRateBuilder,
        'Explain the net output change per unit input over the specified interval. Require the'
        + ' direction and units, including a meaningful explanation for a zero average.'
    ),
    ...toTargets(
        'F-IF.B.6-estimate-rate-from-graph',
        estimateRateFromGraphBuilder,
        'Read both endpoint heights visually, estimate the secant quotient with appropriate'
        + ' precision, and show how the scale supports the estimate.'
    ),
    ...toTargets(
        'F-IF.A.1-classify-set-correspondence',
        classifySetCorrespondenceBuilder,
        'Give the domain, codomain and proposed assignments, including sets of words or shapes. Decide'
        + ' which assignments define functions and identify the witness: each input needs exactly one image'
        + ' in the codomain. Repeated outputs and unused codomain elements are allowed.'
    ),
    ...toTargets(
        'F-IF.A.1-graph-as-equation',
        graphAsEquationBuilder,
        'Display y = f(x), the rule and a labeled graph. Ask why satisfying pairs give the graph and'
        + ' test the claim on candidate coordinates. Include discrete and continuous examples.'
    ),
    ...toTargets(
        'F-IF.C.8a-factor-quadratic-to-interpret-zeros',
        factorQuadraticToInterpretZerosBuilder,
        'Factor the supplied model, identify the resulting roots, and explain which zeros are'
        + ' admissible and what each means for the quantities.'
    ),
    ...toTargets(
        'F-IF.C.8a-complete-square-to-interpret-vertex',
        completeSquareToInterpretVertexBuilder,
        'Complete the square, explain the extremal input and output in context, and interpret the'
        + ' equal outputs at admissible inputs equidistant from the axis.'
    ),
    ...toTargets(
        'F-IF.B.4-interpret-key-features',
        interpretKeyFeaturesBuilder,
        'Ask what the displayed feature means for the named quantities. A zero appears as an'
        + ' x-intercept of the graph or as a table row with output zero. A table must contain enough'
        + ' information to establish the assertion. Interpret the output at input zero, or explain'
        + ' why the domain excludes zero. Sampled end behavior requires further supporting information.'
    ),
    ...toTargets(
        'F-IF.B.4-sketch-contextual-features',
        sketchContextualFeaturesBuilder,
        'Ask the learner to sketch a possible graph from the verbal account on labeled axes. Show a'
        + ' valid example and explain the required feature, including the value at zero or its absence'
        + ' when specified. Accept all graphs meeting the description.'
    ),
    ...toTargets(
        'F-IF.C.7a-graph-linear-quadratic',
        graphLinearQuadraticBuilder,
        'Construct the graph on scaled axes and label its zeros as x-intercepts, its y-intercept and'
        + ' any applicable maximum or minimum. Explain when the domain excludes zero or a requested'
        + ' feature is absent.'
    ),
    ...toTargets(
        'F-IF.C.7b-graph-root-functions',
        graphRootFunctionsBuilder,
        'Construct the requested radical graph from its formula and honor its domain. The solution'
        + ' distinguishes an even-root endpoint from an odd-root curve through it.'
    ),
    ...toTargets(
        'F-IF.C.7b-graph-piecewise-functions',
        graphPiecewiseFunctionsBuilder,
        'Construct all pieces and distinguish open and closed endpoints, jumps and joined branches'
        + ' as appropriate. For absolute values, expose how the expression changes across its corner.'
    ),
    ...toTargets(
        'F-IF.C.7d-graph-rational-functions',
        graphRationalFunctionsBuilder,
        'Draw the separate branches and their long-run behavior. With suitable factors, locate'
        + ' zeros, label applicable asymptotes, and show holes at any excluded inputs with a finite'
        + ' limit.'
    ),
    ...toTargets(
        'F-IF.C.7e-graph-exponential-logarithmic',
        graphExponentialLogarithmicBuilder,
        'Construct the graph. Mark its zero as the x-intercept, or state why it has none. Mark the'
        + ' y-intercept or explain why zero lies outside the domain. Indicate behavior at each unbounded end'
        + ' and respect finite domain boundaries and asymptotes.'
    ),
    ...toTargets(
        'F-IF.C.9-compare-represented-functions',
        compareRepresentedFunctionsBuilder,
        'Use both representations to compare the property over the relevant domains or interval. A'
        + ' table must identify sufficient domain/structural information for a claim about a whole'
        + ' function.'
    )
];

export const implementationTodos: ImplementationTodo[] = [

];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [
    {
        targets: ['A-SSE.B.3c-rewrite-exponential-function', 'F-IF.C.8b-interpret-exponential-forms'],
        reason: 'Both competencies use exponent laws to rewrite an exponential expression and'
            + ' explain the growth or decay property the new form reveals, including fractional'
            + ' exponents. Interpreting given model parameters is a separate F-LE.B.5 competency.'
    }
];
