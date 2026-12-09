import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {
    defineImplementationPackage,
    toImplementationTodos
} from '../../lib/dataset-permutation-builder.ts';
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

const setFunctionCorrespondenceImplementation = defineImplementationPackage({
    id: 'set-function-correspondence',
    description: 'Classify assignments between declared finite sets, including nonnumeric elements.',
    generators: [{module: 'function-correspondences', strategy: 'expand'}],
    views: [{module: 'function-rule-classification', strategy: 'expand'}]
});

const functionNotationUseImplementation = defineImplementationPackage({
    id: 'function-notation-use',
    description: 'Read, write and interpret statements in function notation.',
    generators: [
        {module: 'function-correspondences', strategy: 'reuse'},
        {module: 'function-graphs', strategy: 'expand'}
    ],
    views: [
        {module: 'function-notation-reading', strategy: 'new'},
        {module: 'function-notation-writing', strategy: 'new'},
        {module: 'function-notation-context', strategy: 'new'}
    ]
});

const functionGraphEquationMembershipImplementation = defineImplementationPackage({
    id: 'function-graph-equation-membership',
    description: 'Relate the coordinates on a function graph to the equation y = f(x).',
    generators: [
        {module: 'function-correspondences', strategy: 'expand'}
    ],
    views: [
        {module: 'function-graph-equation-membership', strategy: 'new'}
    ]
});

const functionDomainAndRangeImplementation = defineImplementationPackage({
    id: 'function-domain-and-range',
    description: 'Determine the domain and range of a supplied function.',
    generators: [
        {module: 'function-correspondences', strategy: 'expand'}
    ],
    views: [
        {module: 'function-domain-range-identification', strategy: 'new'}
    ]
});

const functionValueEvaluationImplementation = defineImplementationPackage({
    id: 'function-value-evaluation',
    description: 'Evaluate a named function using a formula, table or graph.',
    generators: [
        {module: 'function-graphs', strategy: 'expand'}
    ],
    views: [
        {module: 'function-value-evaluation', strategy: 'new'}
    ]
});

const sequenceAsIndexedFunctionImplementation = defineImplementationPackage({
    id: 'sequence-as-indexed-function',
    description: 'Identify how the domain and rule of an indexed sequence define a function.',
    generators: [
        {module: 'indexed-sequences', strategy: 'reuse'}
    ],
    views: [
        {module: 'sequence-function-domain', strategy: 'new'}
    ]
});

const contextualFunctionFeaturesImplementation = defineImplementationPackage({
    id: 'contextual-function-features',
    description: 'Interpret function features in context and sketch a graph from described'
        + ' features.',
    generators: [
        {module: 'contextual-function-graphs', strategy: 'new'}
    ],
    views: [
        {module: 'contextual-function-feature-interpretation', strategy: 'new'},
        {module: 'contextual-function-feature-sketch', strategy: 'new'}
    ]
});

const functionDomainGraphImplementation = defineImplementationPackage({
    id: 'function-domain-graph',
    description: 'Relate the permissible inputs in a function domain to its graph and context.',
    generators: [
        {module: 'function-graphs', strategy: 'expand'}
    ],
    views: [
        {module: 'function-domain-interpretation', strategy: 'new'}
    ]
});

const functionIntervalRatesImplementation = defineImplementationPackage({
    id: 'function-interval-rates',
    description: 'Calculate, interpret and estimate average rates of change over specified'
        + ' intervals.',
    generators: [
        {module: 'function-interval-rate-relations', strategy: 'new'}
    ],
    views: [
        {module: 'function-average-rate-calculation', strategy: 'new'},
        {module: 'function-average-rate-interpretation', strategy: 'new'},
        {module: 'function-graph-rate-estimation', strategy: 'new'}
    ]
});

const symbolicFunctionGraphingImplementation = defineImplementationPackage({
    id: 'symbolic-function-graphing',
    description: 'Construct graphs from symbolic rules and indicate the features required by each'
        + ' family.',
    generators: [
        {module: 'polynomial-forms', strategy: 'reuse'},
        {module: 'sinusoidal-model-relations', strategy: 'reuse'},
        {module: 'symbolic-function-feature-graphs', strategy: 'new'}
    ],
    views: [
        {module: 'symbolic-function-graphing', strategy: 'new'},
        {module: 'sinusoidal-function-graphing', strategy: 'new'},
        {module: 'function-feature-graph-construction', strategy: 'new'}
    ]
});

const quadraticFormFeaturesImplementation = defineImplementationPackage({
    id: 'quadratic-form-features',
    description: 'Rewrite contextual quadratic functions to explain their zeros, extrema and'
        + ' symmetry.',
    generators: [
        {module: 'contextual-quadratic-forms', strategy: 'new'}
    ],
    views: [
        {module: 'quadratic-form-interpretation', strategy: 'new'}
    ]
});

const exponentialFormInterpretationImplementation = defineImplementationPackage({
    id: 'exponential-form-interpretation',
    description: 'Use an equivalent exponential form to explain the feature it exposes.',
    generators: [
        {module: 'exponential-function-forms', strategy: 'reuse'}
    ],
    views: [
        {module: 'exponential-form-interpretation', strategy: 'reuse'}
    ]
});

const compareFunctionFamiliesImplementation = defineImplementationPackage({
    id: 'compare-function-families',
    description: 'Compare a stated property of functions presented through different'
        + ' representations.',
    generators: [
        {module: 'paired-function-relations', strategy: 'reuse'},
        {module: 'function-family-comparison-pairs', strategy: 'new'}
    ],
    views: [
        {module: 'function-property-comparison', strategy: 'reuse'},
        {module: 'represented-function-family-comparison', strategy: 'new'}
    ]
});

export const spec: CompetencyTarget[] = [];

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos(
        'F-IF.A.1-classify-set-correspondence',
        classifySetCorrespondenceBuilder,
        setFunctionCorrespondenceImplementation,
        'Give the domain, codomain and proposed assignments, including sets of words or shapes. Decide'
        + ' which assignments define functions and identify the witness: each input needs exactly one image'
        + ' in the codomain. Repeated outputs and unused codomain elements are allowed.'
    ),
    ...toImplementationTodos(
        'F-IF.A.1-read-function-notation',
        readFunctionNotationBuilder,
        functionNotationUseImplementation,
        'Distinguish f, the function, from f(x), its output for the argument x. Ask the learner to'
        + ' explain that distinction using a displayed correspondence.'
    ),
    ...toImplementationTodos(
        'F-IF.A.1-graph-as-equation',
        graphAsEquationBuilder,
        functionGraphEquationMembershipImplementation,
        'Display y = f(x), the rule and a labeled graph. Ask why satisfying pairs give the graph and'
        + ' test the claim on candidate coordinates. Include discrete and continuous examples.'
    ),
    ...toImplementationTodos(
        'F-IF.A.1-identify-domain-and-range',
        identifyDomainAndRangeBuilder,
        functionDomainAndRangeImplementation,
        'Show a finite numeric correspondence. Ask for the set of admitted inputs and the set of'
        + ' attained outputs. Include repeated outputs, so the range has fewer elements than the'
        + ' domain.'
    ),
    ...toImplementationTodos(
        'F-IF.A.2-write-function-notation',
        writeFunctionNotationBuilder,
        functionNotationUseImplementation,
        'Translate the statement into an equality such as h(3) = 8, putting the input and output in'
        + ' their proper positions.'
    ),
    ...toImplementationTodos(
        'F-IF.A.2-evaluate-function',
        evaluateFunctionBuilder,
        functionValueEvaluationImplementation,
        'Ask for f(a). The worked answer shows the numerical substitution or locates the appropriate'
        + ' entry or point and reports its output.'
    ),
    ...toImplementationTodos(
        'F-IF.A.2-interpret-function-statement',
        interpretFunctionStatementBuilder,
        functionNotationUseImplementation,
        'Read the scenario and explain a statement such as T(3) = 12 in words, specifying which'
        + ' quantity has which value, with units.'
    ),
    ...toImplementationTodos(
        'F-IF.A.3-sequence-as-function',
        sequenceAsFunctionBuilder,
        sequenceAsIndexedFunctionImplementation,
        'Ask why the sequence gives a function, what f(n) denotes, and which integers belong to the'
        + ' domain. Include non-integer or repeated term values to distinguish terms from indices.'
    ),
    ...toImplementationTodos(
        'F-IF.B.4-interpret-key-features',
        interpretKeyFeaturesBuilder,
        contextualFunctionFeaturesImplementation,
        'Ask what the displayed feature means for the named quantities. A zero appears as an'
        + ' x-intercept of the graph or as a table row with output zero. A table must contain enough'
        + ' information to establish the assertion. Interpret the output at input zero, or explain'
        + ' why the domain excludes zero. Sampled end behavior requires further supporting information.'
    ),
    ...toImplementationTodos(
        'F-IF.B.4-sketch-contextual-features',
        sketchContextualFeaturesBuilder,
        contextualFunctionFeaturesImplementation,
        'Ask the learner to sketch a possible graph from the verbal account on labeled axes. Show a'
        + ' valid example and explain the required feature, including the value at zero or its absence'
        + ' when specified. Accept all graphs meeting the description.'
    ),
    ...toImplementationTodos(
        'F-IF.B.5-relate-domain-to-graph',
        relateDomainToGraphBuilder,
        functionDomainGraphImplementation,
        'Relate plotted inputs, gaps or endpoints to a domain, and explain any further restrictions'
        + ' imposed by the quantities. For engine counts, show discrete points at meaningful integers.'
    ),
    ...toImplementationTodos(
        'F-IF.B.6-calculate-average-rate',
        calculateAverageRateBuilder,
        functionIntervalRatesImplementation,
        'Obtain both endpoint values and form the signed quotient (f(b) − f(a))/(b − a). A'
        + ' successful response gives the quotient for the specified interval.'
    ),
    ...toImplementationTodos(
        'F-IF.B.6-interpret-average-rate',
        interpretAverageRateBuilder,
        functionIntervalRatesImplementation,
        'Explain the net output change per unit input over the specified interval. Require the'
        + ' direction and units, including a meaningful explanation for a zero average.'
    ),
    ...toImplementationTodos(
        'F-IF.B.6-estimate-rate-from-graph',
        estimateRateFromGraphBuilder,
        functionIntervalRatesImplementation,
        'Read both endpoint heights visually, estimate the secant quotient with appropriate'
        + ' precision, and show how the scale supports the estimate.'
    ),
    ...toImplementationTodos(
        'F-IF.C.7a-graph-linear-quadratic',
        graphLinearQuadraticBuilder,
        symbolicFunctionGraphingImplementation,
        'Construct the graph on scaled axes and label its zeros as x-intercepts, its y-intercept and'
        + ' any applicable maximum or minimum. Explain when the domain excludes zero or a requested'
        + ' feature is absent.'
    ),
    ...toImplementationTodos(
        'F-IF.C.7b-graph-root-functions',
        graphRootFunctionsBuilder,
        symbolicFunctionGraphingImplementation,
        'Construct the requested radical graph from its formula and honor its domain. The solution'
        + ' distinguishes an even-root endpoint from an odd-root curve through it.'
    ),
    ...toImplementationTodos(
        'F-IF.C.7b-graph-piecewise-functions',
        graphPiecewiseFunctionsBuilder,
        symbolicFunctionGraphingImplementation,
        'Construct all pieces and distinguish open and closed endpoints, jumps and joined branches'
        + ' as appropriate. For absolute values, expose how the expression changes across its corner.'
    ),
    ...toImplementationTodos(
        'F-IF.C.7c-graph-polynomial-functions',
        graphPolynomialFunctionsBuilder,
        symbolicFunctionGraphingImplementation,
        'Construct the graph with appropriate tails. When suitable factors are available, locate the'
        + ' zeros and show contact or crossing where multiplicity supplies that information.'
    ),
    ...toImplementationTodos(
        'F-IF.C.7d-graph-rational-functions',
        graphRationalFunctionsBuilder,
        symbolicFunctionGraphingImplementation,
        'Draw the separate branches and their long-run behavior. With suitable factors, locate'
        + ' zeros, label applicable asymptotes, and show holes at any excluded inputs with a finite'
        + ' limit.'
    ),
    ...toImplementationTodos(
        'F-IF.C.7e-graph-exponential-logarithmic',
        graphExponentialLogarithmicBuilder,
        symbolicFunctionGraphingImplementation,
        'Construct the graph. Mark its zero as the x-intercept, or state why it has none. Mark the'
        + ' y-intercept or explain why zero lies outside the domain. Indicate behavior at each unbounded end'
        + ' and respect finite domain boundaries and asymptotes.'
    ),
    ...toImplementationTodos(
        'F-IF.C.7e-graph-trigonometric-oscillation',
        graphTrigonometricOscillationBuilder,
        symbolicFunctionGraphingImplementation,
        'Construct a labeled cycle with a repeated reference point. Mark the midline, vertical'
        + ' amplitude and one fundamental period.'
    ),
    ...toImplementationTodos(
        'F-IF.C.8a-factor-quadratic-to-interpret-zeros',
        factorQuadraticToInterpretZerosBuilder,
        quadraticFormFeaturesImplementation,
        'Factor the supplied model, identify the resulting roots, and explain which zeros are'
        + ' admissible and what each means for the quantities.'
    ),
    ...toImplementationTodos(
        'F-IF.C.8a-complete-square-to-interpret-vertex',
        completeSquareToInterpretVertexBuilder,
        quadraticFormFeaturesImplementation,
        'Complete the square, explain the extremal input and output in context, and interpret the'
        + ' equal outputs at admissible inputs equidistant from the axis.'
    ),
    ...toImplementationTodos(
        'F-IF.C.8b-interpret-exponential-forms',
        interpretExponentialFormsBuilder,
        exponentialFormInterpretationImplementation,
        'Rewrite to expose a factor per stated interval. Explain what the new form reveals, classify'
        + ' growth or decay, and report the percent rate of change in the source’s examples. The'
        + ' fraction-exponent variant covers rescaled times such as t/10.'
    ),
    ...toImplementationTodos(
        'F-IF.C.9-compare-represented-functions',
        compareRepresentedFunctionsBuilder,
        compareFunctionFamiliesImplementation,
        'Use both representations to compare the property over the relevant domains or interval. A'
        + ' table must identify sufficient domain/structural information for a claim about a whole'
        + ' function.'
    )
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
