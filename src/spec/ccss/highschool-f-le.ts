import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {
    defineImplementationPackage,
    toImplementationTodos,
    toTargets
} from '../../lib/dataset-permutation-builder.ts';
import type {
    BeyondScopeEntry,
    CompetencyTarget,
    ImplementationTodo,
    OntologyTodo,
    TargetEquivalence
} from '../../types/ml-engine.ts';

const dataSources = [
    [Scope.SymbolicAlgebraicRepresentation, Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem],
    [Scope.SymbolicAlgebraicRepresentation, Area.OrderedCoordinatePair],
    [Scope.SymbolicAlgebraicRepresentation, Area.OrderedCoordinatePair, Scope.TabularAlgebraicRepresentation]
];
const sequenceDescription = [Area.AlgebraicModeling, Scope.VerbalAlgebraicRepresentation];

const exponentialFunction = [Area.NumericFunction, Area.ExponentialExpressionDependence];
const multiplicativeSources = [
    ...dataSources.map(source => [...exponentialFunction, ...source]),
    [...exponentialFunction, Area.AlgebraicModeling, Area.Equation, Area.IndependentVariable,
        Area.DependentVariable, Ability.TextualReception],
    ...dataSources.map(source => [Area.GeometricSequence, ...source]),
    [Area.GeometricSequence, ...sequenceDescription]
];

const constructLinearModelBuilder = new DatasetPermutationBuilder().addLabels([
    Area.AlgebraicModeling, Area.AffineExpressionDependence, Area.NumericFunction, Area.Equation,
    Area.IndependentVariable, Area.DependentVariable, Ability.TextualReception, Ability.Formalization
]);

const proveEqualDifferencesBuilder = new DatasetPermutationBuilder().addLabels([
    Area.AffineExpressionDependence, Area.AverageRateOfChange, Scope.DirectProof,
    Ability.DeductiveReasoning, Ability.TextualArticulation
]);

const proveEqualFactorsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ExponentialExpressionDependence, Area.ExponentLaws, Scope.DirectProof,
    Ability.DeductiveReasoning, Ability.TextualArticulation
]);

const recognizeConstantRateBuilder = new DatasetPermutationBuilder().addLabels([
    Area.AffineExpressionDependence, Area.AverageRateOfChange, Scope.VerbalAlgebraicRepresentation,
    Ability.ConceptClassification
]);

const recognizeConstantPercentBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ExponentialExpressionDependence, Scope.VerbalAlgebraicRepresentation,
    Ability.ConceptClassification
]);

const constructLinearRuleFromObservationsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Area.AffineExpressionDependence, Area.Equation, Area.AverageRateOfChange,
        Area.ConstantTerm, Scope.SymbolicAlgebraicRepresentation, Ability.Formalization
    ])
    .applyLabelVariants([
        [Area.OrderedCoordinatePair],
        [Scope.TabularAlgebraicRepresentation],
        [Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem],
        [Scope.VerbalAlgebraicRepresentation]
    ]);

const constructArithmeticSequenceBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ArithmeticSequence, Ability.Formalization
    ])
    .applyLabelVariants([...dataSources, sequenceDescription]);

const constructMultiplicativeRuleBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Ability.Formalization
    ])
    .applyLabelVariants(multiplicativeSources);

const observeEventualDominanceBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ExponentialExpressionDependence, Area.FunctionEndBehavior,
        Scope.GraphicalAlgebraicRepresentation, Scope.TabularAlgebraicRepresentation,
        Ability.InductiveReasoning
    ])
    .applyLabelVariants([
        [Area.AffineExpressionDependence],
        [Area.QuadraticExpressionDependence],
        [Area.PolynomialExpressionDependence]
    ]);

const expressLogarithmicSolutionBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ExponentialExpressionDependence, Area.EquationSolving, Area.Logarithm,
    Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution
]);

const evaluateLogarithmicSolutionBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ExponentialExpressionDependence, Area.Logarithm, Area.NumericApproximation,
    Scope.NumericalCalculator, Ability.ProcedureExecution
]);

const interpretModelParametersBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumericFunction, Area.FunctionValueAtZero, Scope.SymbolicAlgebraicRepresentation, Ability.Interpretation
    ])
    .applyLabelVariants([
        [Area.AffineExpressionDependence, Area.AverageRateOfChange, Area.ConstantTerm],
        [Area.ExponentialExpressionDependence, Area.Coefficient, Area.PowerBase]
    ]);

const equalIntervalGrowthProofsImplementation = defineImplementationPackage({
    id: 'equal-interval-growth-proofs',
    description: 'Prove the change or factor over equal input intervals for linear and exponential'
        + ' functions.',
    generators: [
        {module: 'growth-model-laws', strategy: 'new'}
    ],
    views: [
        {module: 'equal-interval-growth-proof', strategy: 'new'}
    ]
});

const growthSituationClassificationImplementation = defineImplementationPackage({
    id: 'growth-situation-classification',
    description: 'Classify situations by their constant additive or multiplicative change.',
    generators: [
        {module: 'growth-model-laws', strategy: 'new'}
    ],
    views: [
        {module: 'growth-situation-classification', strategy: 'new'}
    ]
});

const constructGrowthRulesImplementation = defineImplementationPackage({
    id: 'construct-growth-rules',
    description: 'Construct a function or sequence rule from its defining relationship or'
        + ' observations.',
    generators: [
        {module: 'signed-affine-quantity', strategy: 'reuse'},
        {module: 'indexed-sequences', strategy: 'reuse'},
        {module: 'growth-model-laws', strategy: 'new'}
    ],
    views: [
        {module: 'growth-rule-construction', strategy: 'new'},
        {module: 'sequence-context-model', strategy: 'reuse'},
        {module: 'algebra-dependent-equation-model', strategy: 'reuse'}
    ]
});

const eventualGrowthComparisonImplementation = defineImplementationPackage({
    id: 'eventual-growth-comparison',
    description: 'Use represented laws to compare eventual exponential and polynomial growth.',
    generators: [
        {module: 'eventual-growth-relations', strategy: 'new'}
    ],
    views: [
        {module: 'eventual-growth-comparison', strategy: 'new'}
    ]
});

const logarithmicModelSolutionsImplementation = defineImplementationPackage({
    id: 'logarithmic-model-solutions',
    description: 'Express exponential-model solutions using logarithms and evaluate them with a'
        + ' calculator.',
    generators: [
        {module: 'exponential-logarithm-relations', strategy: 'reuse'}
    ],
    views: [
        {module: 'exponential-model-exact-solution', strategy: 'new'},
        {module: 'calculator-expression-evaluation', strategy: 'new'}
    ]
});

const interpretGrowthParametersImplementation = defineImplementationPackage({
    id: 'interpret-growth-parameters',
    description: 'Interpret coefficients and growth parameters in the context of a given model.',
    generators: [
        {module: 'signed-affine-quantity', strategy: 'expand'},
        {module: 'growth-model-laws', strategy: 'reuse'}
    ],
    views: [
        {module: 'symbolic-affine-parameter-interpretation', strategy: 'new'},
        {module: 'growth-parameter-interpretation', strategy: 'new'}
    ]
});

export const spec: CompetencyTarget[] = [
    ...toTargets(
        'F-LE.A.2-construct-linear-model',
        constructLinearModelBuilder,
        'Two contextual quantities and their dependence. Name the variables and write the equation'
        + ' with the correct rate and starting amount.'
    )
];

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos(
        'F-LE.A.1a-prove-equal-differences',
        proveEqualDifferencesBuilder,
        equalIntervalGrowthProofsImplementation,
        'Derive f(x+h)−f(x)=mh for an arbitrary starting input x and fixed interval h. Explain in'
        + ' words why the difference is independent of x.'
    ),
    ...toImplementationTodos(
        'F-LE.A.1a-prove-equal-factors',
        proveEqualFactorsBuilder,
        equalIntervalGrowthProofsImplementation,
        'For g(x)=abˣ, derive g(x+h)=bʰg(x) using the exponent addition law. Explain in words why'
        + ' the factor depends on h alone.'
    ),
    ...toImplementationTodos(
        'F-LE.A.1b-recognize-constant-rate',
        recognizeConstantRateBuilder,
        growthSituationClassificationImplementation,
        'Select the situation with a fixed change in output units for each input unit from accounts'
        + ' contrasting fixed addition with a fixed percentage of the preceding amount. Include an'
        + ' affine example with a nonzero starting value.'
    ),
    ...toImplementationTodos(
        'F-LE.A.1c-recognize-constant-percent',
        recognizeConstantPercentBuilder,
        growthSituationClassificationImplementation,
        'Select the account in which the same percentage applies to each successive current amount.'
        + ' Contrast it with a fixed addition referenced to the original amount. Include growth and'
        + ' decay across draws.'
    ),
    ...toImplementationTodos(
        'F-LE.A.2-construct-linear-rule-from-observations',
        constructLinearRuleFromObservationsBuilder,
        constructGrowthRulesImplementation,
        'State that the relationship is affine. Give two observations with distinct inputs as a pair'
        + ' list, table, scaled graph or two measurements in prose. Ask the learner to write a complete'
        + ' symbolic rule for any admissible input. For example, observations (2, 7) and (4, 11) give y'
        + ' = 2x + 3. The rule must reproduce both observations.'
    ),
    ...toImplementationTodos(
        'F-LE.A.2-construct-arithmetic-sequence',
        constructArithmeticSequenceBuilder,
        constructGrowthRulesImplementation,
        'From a graph, verbal relationship, two indexed terms or two table entries, write a rule for'
        + ' every term on the stated integer domain. Accept either an initial term and recurrence or an'
        + ' explicit formula in the index. A graph shows disconnected points.'
    ),
    ...toImplementationTodos(
        'F-LE.A.2-construct-multiplicative-rule',
        constructMultiplicativeRuleBuilder,
        constructGrowthRulesImplementation,
        'Recover and write the multiplicative rule from the given graph, verbal relationship, two'
        + ' pairs, or two table entries. Make the model family explicit when the data alone'
        + ' underdetermine it. Show discrete indexing for a sequence.'
    ),
    ...toImplementationTodos(
        'F-LE.A.3-observe-eventual-dominance',
        observeEventualDominanceBuilder,
        eventualGrowthComparisonImplementation,
        'Read the graph and associated table for both laws. Describe which eventually stays larger'
        + ' as input increases, including examples in which the polynomial leads at first. Show the'
        + ' laws and a horizon past the final crossing.'
    ),
    ...toImplementationTodos(
        'F-LE.A.4-express-logarithmic-solution',
        expressLogarithmicSolutionBuilder,
        logarithmicModelSolutionsImplementation,
        'Given ab^(ct)=d in context, isolate the power and express t=log_b(d/a)/c. Retain the exact'
        + ' expression. Use b from {2, 10, e} across draws.'
    ),
    ...toImplementationTodos(
        'F-LE.A.4-evaluate-logarithmic-solution',
        evaluateLogarithmicSolutionBuilder,
        logarithmicModelSolutionsImplementation,
        'Provide the model and its exact logarithmic solution. Elicit a valid calculator entry and a'
        + ' rounded value in context. The solution shows the expression entered, display and requested'
        + ' precision.'
    ),
    ...toImplementationTodos(
        'F-LE.B.5-interpret-model-parameters',
        interpretModelParametersBuilder,
        interpretGrowthParametersImplementation,
        'Give the rule, units and a domain containing zero. Ask what each number means. For'
        + ' mx+c address change per unit and value at zero. For abˣ address initial amount and per-unit'
        + ' factor, including decay. In a model with exponent ct, explain the time scaling and'
        + ' distinguish b from the per-unit factor bᶜ.'
    )
];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [
    {
        targets: ['F-LE.A.2-construct-linear-model', '8.F.B.4-construct-linear-model'],
        reason: 'Both write an affine equation relating two named quantities from a context that'
            + ' supplies a rate and starting amount. Constructing the equation from two observations'
            + ' and constructing sequence or exponential rules are separate F-LE.A.2 competencies.'
    }
];
