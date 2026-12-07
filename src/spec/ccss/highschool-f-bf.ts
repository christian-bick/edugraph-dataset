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

const sequenceFamilies = [[Area.ArithmeticSequence], [Area.GeometricSequence]];

const deriveExplicitRuleBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicModeling, Area.NumericFunction, Area.Equation, Area.IndependentVariable,
        Area.DependentVariable, Ability.TextualReception, Ability.Formalization
    ])
    .applyLabelVariants([
        [Area.AffineExpressionDependence],
        [Area.QuadraticExpressionDependence],
        [Area.ExponentialExpressionDependence],
        [Area.RationalExpressionDependence]
    ]);

const deriveRecursiveProcessBuilder = new DatasetPermutationBuilder().addLabels([
    Area.AlgebraicModeling, Area.RecursiveSequence, Scope.VerbalAlgebraicRepresentation,
    Scope.SymbolicAlgebraicRepresentation, Ability.Formalization
]);

const deriveCalculationStepsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.NumericFunction, Scope.VerbalAlgebraicRepresentation, Ability.ProcedureDerivation
]);

const combineFunctionsArithmeticallyBuilder = new DatasetPermutationBuilder().addLabels([
    Area.FunctionArithmetic, Scope.SymbolicAlgebraicRepresentation, Ability.Formalization
]);

const composeFunctionsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.FunctionComposition, Scope.SymbolicAlgebraicRepresentation, Ability.Formalization
]);

const writeRecursiveSequenceBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.RecursiveSequence, Scope.SymbolicAlgebraicRepresentation, Ability.Formalization
    ])
    .applyLabelVariants(sequenceFamilies);

const writeExplicitSequenceBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicExpression, Scope.SymbolicAlgebraicRepresentation, Ability.Formalization
    ])
    .applyLabelVariants([
        [Area.ArithmeticSequence, Area.AffineExpressionDependence],
        [Area.GeometricSequence]
    ]);

const modelSequenceInContextBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicModeling, Scope.VerbalAlgebraicRepresentation, Ability.Formalization
    ])
    .applyLabelVariants(sequenceFamilies);

const translateSequenceRulesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.RecursiveSequence, Area.AlgebraicExpression, Scope.SymbolicAlgebraicRepresentation,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([
        [Area.ArithmeticSequence, Area.AffineExpressionDependence],
        [Area.ArithmeticSequence],
        [Area.GeometricSequence]
    ]);

const identifyTransformationEffectBuilder = new DatasetPermutationBuilder().addLabels([
    Area.FunctionTransformation, Scope.GraphicalAlgebraicRepresentation,
    Scope.SymbolicAlgebraicRepresentation, Ability.Interpretation
]);

const recoverTransformationParameterBuilder = new DatasetPermutationBuilder().addLabels([
    Area.FunctionTransformation, Scope.GraphicalAlgebraicRepresentation, Ability.ProcedureInversion
]);

const investigateTransformationCasesBuilder = new DatasetPermutationBuilder().addLabels([
    Area.FunctionTransformation, Scope.GraphicalAlgebraicRepresentation, Scope.DigitalGraphingTool,
    Ability.InductiveReasoning, Ability.VisualArticulation
]);

const classifyFunctionParityBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Ability.ConceptClassification
    ])
    .applyLabelVariants([[Area.EvenFunctionSymmetry], [Area.OddFunctionSymmetry]])
    .applyLabelVariants([
        [Scope.GraphicalAlgebraicRepresentation],
        [Scope.SymbolicAlgebraicRepresentation]
    ]);

const findPreimageBuilder = new DatasetPermutationBuilder().addLabels([
    Area.EquationSolving, Area.OneToOneFunction, Scope.SymbolicAlgebraicRepresentation,
    Ability.ProcedureInversion
]);

const writeInverseFunctionBuilder = new DatasetPermutationBuilder().addLabels([
    Area.FunctionInversion, Area.AlgebraicExpression, Scope.SymbolicAlgebraicRepresentation,
    Ability.Formalization
]);

const verifyInversesByCompositionBuilder = new DatasetPermutationBuilder().addLabels([
    Area.FunctionInversion, Area.FunctionComposition, Scope.SymbolicAlgebraicRepresentation,
    Ability.CorrectnessEvaluation
]);

const readInverseValuesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.FunctionInversion, Ability.InformationExtraction
    ])
    .applyLabelVariants([
        [Scope.GraphicalAlgebraicRepresentation],
        [Scope.TabularAlgebraicRepresentation]
    ]);

const restrictDomainForInverseBuilder = new DatasetPermutationBuilder().addLabels([
    Area.FunctionDomain, Area.OneToOneFunction, Scope.SymbolicAlgebraicRepresentation,
    Ability.ConceptSpecification
]);

const explainExponentialLogarithmInversesBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Logarithm, Area.Exponentiation, Area.FunctionInversion, Scope.SymbolicAlgebraicRepresentation,
    Ability.Interpretation
]);

const solveUsingExponentialLogarithmInversesBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Logarithm, Area.Exponentiation, Area.EquationSolving, Scope.SymbolicAlgebraicRepresentation,
    Ability.ProcedureExecution
]);

const contextFunctionRulesImplementation = defineImplementationPackage({
    id: 'context-function-rules',
    description: 'Express a relationship from context as an explicit rule or an ordered output'
        + ' calculation.',
    generators: [
        {module: 'signed-affine-quantity', strategy: 'reuse'},
        {module: 'quadratic-rational-contexts', strategy: 'reuse'},
        {module: 'growth-model-laws', strategy: 'reuse'},
        {module: 'algebra-covariation', strategy: 'reuse'}
    ],
    views: [
        {module: 'signed-affine-model-construction', strategy: 'reuse'},
        {module: 'algebra-dependent-equation-model', strategy: 'reuse'},
        {module: 'context-function-calculation-steps', strategy: 'new'}
    ]
});

const contextSequenceModelsImplementation = defineImplementationPackage({
    id: 'context-sequence-models',
    description: 'Construct an indexed sequence model for a quantitative situation.',
    generators: [
        {module: 'indexed-sequences', strategy: 'new'}
    ],
    views: [
        {module: 'sequence-context-model', strategy: 'new'}
    ]
});

const combineFunctionRulesImplementation = defineImplementationPackage({
    id: 'combine-function-rules',
    description: 'Build a new function by combining outputs or composing functions over a valid'
        + ' domain.',
    generators: [
        {module: 'combined-function-rules', strategy: 'new'}
    ],
    views: [
        {module: 'function-arithmetic-model', strategy: 'new'},
        {module: 'function-composition-model', strategy: 'new'}
    ]
});

const sequenceRepresentationsImplementation = defineImplementationPackage({
    id: 'sequence-representations',
    description: 'Write and translate explicit and recursive rules for arithmetic and geometric'
        + ' sequences.',
    generators: [
        {module: 'indexed-sequences', strategy: 'new'}
    ],
    views: [
        {module: 'sequence-rule-writing', strategy: 'new'},
        {module: 'sequence-convert-rule', strategy: 'new'}
    ]
});

const functionGraphTransformationsImplementation = defineImplementationPackage({
    id: 'function-graph-transformations',
    description: 'Describe, identify and investigate the effect of transformations on a function'
        + ' graph.',
    generators: [
        {module: 'transformed-function-graphs', strategy: 'new'}
    ],
    views: [
        {module: 'function-transformation-effect', strategy: 'new'},
        {module: 'function-transformation-parameter', strategy: 'new'},
        {module: 'function-transform-case-investigation', strategy: 'new'}
    ]
});

const functionParityClassificationImplementation = defineImplementationPackage({
    id: 'function-parity-classification',
    description: 'Classify even and odd functions from a graph or symbolic rule.',
    generators: [
        {module: 'function-graphs', strategy: 'expand'}
    ],
    views: [
        {module: 'function-parity-classification', strategy: 'new'}
    ]
});

const inverseFunctionAnalysisImplementation = defineImplementationPackage({
    id: 'inverse-function-analysis',
    description: 'Find preimages, construct and verify inverses, and identify an invertible domain'
        + ' restriction.',
    generators: [
        {module: 'invertible-function-relations', strategy: 'new'}
    ],
    views: [
        {module: 'invertible-function-preimage', strategy: 'new'},
        {module: 'function-write-inverse', strategy: 'new'},
        {module: 'function-verify-inverse', strategy: 'new'},
        {module: 'function-read-inverse', strategy: 'new'},
        {module: 'function-restrict-domain', strategy: 'new'}
    ]
});

const exponentialLogarithmInversesImplementation = defineImplementationPackage({
    id: 'exponential-logarithm-inverses',
    description: 'Explain and apply the inverse relationship between exponentials and logarithms.',
    generators: [
        {module: 'exponential-logarithm-relations', strategy: 'new'}
    ],
    views: [
        {module: 'explain-exponential-log-inverse', strategy: 'new'},
        {module: 'solve-exponential-log-inverse', strategy: 'new'}
    ]
});

export const spec: CompetencyTarget[] = [];

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos(
        'F-BF.A.1a-derive-explicit-rule',
        deriveExplicitRuleBuilder,
        contextFunctionRulesImplementation,
        'Give the quantities, their admissible inputs and the relationship in words. Ask for the'
        + ' output as a rule in the named input that works for every admissible input. For an affine'
        + ' relationship the rule uses the given rate and starting amount. For a rational relationship,'
        + ' derive a rule whose denominator still depends on the input after cancellation and state its'
        + ' original domain restrictions.'
    ),
    ...toImplementationTodos(
        'F-BF.A.1a-derive-recursive-process',
        deriveRecursiveProcessBuilder,
        contextSequenceModelsImplementation,
        'A process describes how the quantity changes with successive periods. Elicit its starting'
        + ' index, initial value or values, and update rule with the valid index range.'
    ),
    ...toImplementationTodos(
        'F-BF.A.1a-derive-calculation-steps',
        deriveCalculationStepsBuilder,
        contextFunctionRulesImplementation,
        'Give the situation and admissible inputs. Ask for a procedure that computes the output for'
        + ' any such input. The solution explains the operations and traces one admissible input.'
    ),
    ...toImplementationTodos(
        'F-BF.A.1b-combine-functions-arithmetically',
        combineFunctionsArithmeticallyBuilder,
        combineFunctionRulesImplementation,
        'Give functions of a common input and a reason to combine their outputs. Ask for the new'
        + ' rule. Draw sums, differences, products and quotients, retaining each original restriction'
        + ' and excluding zero denominators.'
    ),
    ...toImplementationTodos(
        'F-BF.A.1c-compose-functions',
        composeFunctionsBuilder,
        combineFunctionRulesImplementation,
        'Show labeled input, intermediate and output quantities. Ask for their composite. The'
        + ' solution substitutes the inner output into the outer rule in order and respects both'
        + ' domains.'
    ),
    ...toImplementationTodos(
        'F-BF.A.2-write-recursive-sequence',
        writeRecursiveSequenceBuilder,
        sequenceRepresentationsImplementation,
        'State the starting index and enough information to determine a constant difference or'
        + ' factor. Ask for an initial term and recurrence defining every later term.'
    ),
    ...toImplementationTodos(
        'F-BF.A.2-write-explicit-sequence',
        writeExplicitSequenceBuilder,
        sequenceRepresentationsImplementation,
        'Give a starting term, index and difference or factor. Ask for an expression for term n,'
        + ' including the offset of the index. For an arithmetic sequence starting at index k with'
        + ' common difference d, the learner writes a rule equivalent to a_n = a_k + (n − k)d.'
    ),
    ...toImplementationTodos(
        'F-BF.A.2-model-sequence-in-context',
        modelSequenceInContextBuilder,
        contextSequenceModelsImplementation,
        'Ask for an indexed model of the quantities in a situation, the meaning of its first term'
        + ' and step, and an output in context. Accept an equivalent recursive or explicit model.'
    ),
    ...toImplementationTodos(
        'F-BF.A.2-translate-sequence-rules',
        translateSequenceRulesBuilder,
        sequenceRepresentationsImplementation,
        'Use three label sets. The affine arithmetic variant gives a recurrence and asks for an'
        + ' explicit term in n. The other arithmetic variant gives the explicit formula and asks for'
        + ' the recurrence with its initial term. The geometric variant draws both directions. Each'
        + ' conversion preserves the index domain and every term.'
    ),
    ...toImplementationTodos(
        'F-BF.B.3-identify-transformation-effect',
        identifyTransformationEffectBuilder,
        functionGraphTransformationsImplementation,
        'Give a source curve and transformed rule with a specified nonzero parameter. Ask how'
        + ' identifiable points and the domain move. Vary inside/outside, addition/multiplication and'
        + ' both signs.'
    ),
    ...toImplementationTodos(
        'F-BF.B.3-recover-transformation-parameter',
        recoverTransformationParameterBuilder,
        functionGraphTransformationsImplementation,
        'Name the transformation form and show the original and changed graphs on calibrated axes.'
        + ' Ask for the signed parameter. Use identifiable features that determine it uniquely.'
    ),
    ...toImplementationTodos(
        'F-BF.B.3-investigate-transformation-cases',
        investigateTransformationCasesBuilder,
        functionGraphTransformationsImplementation,
        'A graphing-tool investigation sheet asks the learner to choose contrasting parameter'
        + ' settings, record plotted cases and annotate how the graph changes. The worked answer shows'
        + ' the entered settings and plots, with an observation grounded in the cases.'
    ),
    ...toImplementationTodos(
        'F-BF.B.3-classify-function-parity',
        classifyFunctionParityBuilder,
        functionParityClassificationImplementation,
        'Classify from a graph on a negation-closed domain or from a rule on that domain. Show'
        + ' reflection across the vertical axis or half-turn about the origin, or verify the'
        + ' corresponding identity in the expression. Include a contrast case where appropriate.'
    ),
    ...toImplementationTodos(
        'F-BF.B.4a-find-preimage',
        findPreimageBuilder,
        inverseFunctionAnalysisImplementation,
        'Give an injective rule and a specified output. Ask for its preimage over the stated domain.'
        + ' Use outputs in the range and check the returned input in the original rule.'
    ),
    ...toImplementationTodos(
        'F-BF.B.4a-write-inverse-function',
        writeInverseFunctionBuilder,
        inverseFunctionAnalysisImplementation,
        'Give a simple invertible formula on a stated domain. Obtain the inverse expression at an'
        + ' arbitrary output, exchange the domain and image, and retain denominator or branch'
        + ' restrictions.'
    ),
    ...toImplementationTodos(
        'F-BF.B.4b-verify-inverses-by-composition',
        verifyInversesByCompositionBuilder,
        inverseFunctionAnalysisImplementation,
        'Give candidate formulas and domains. Ask whether they are inverse. Evaluate both orders and'
        + ' test the identity on the corresponding sets, including domain and image compatibility.'
    ),
    ...toImplementationTodos(
        'F-BF.B.4c-read-inverse-values',
        readInverseValuesBuilder,
        inverseFunctionAnalysisImplementation,
        'Supply an original relation guaranteed to be invertible. Given an output, locate its unique'
        + ' input on the curve or in the table and return that input as the inverse value.'
    ),
    ...toImplementationTodos(
        'F-BF.B.4d-restrict-domain-for-inverse',
        restrictDomainForInverseBuilder,
        inverseFunctionAnalysisImplementation,
        'Supply a rule and distinct inputs sharing an output. Ask for a domain restriction that'
        + ' keeps a meaningful branch and explain why it makes the restricted function injective.'
        + ' Accept alternative valid restrictions allowed by the prompt.'
    ),
    ...toImplementationTodos(
        'F-BF.B.5-explain-exponential-logarithm-inverses',
        explainExponentialLogarithmInversesBuilder,
        exponentialLogarithmInversesImplementation,
        'Give a valid base and show corresponding exponential and logarithmic statements. Ask how'
        + ' their input and output roles reverse and why the equivalence holds for the stated domain.'
    ),
    ...toImplementationTodos(
        'F-BF.B.5-solve-using-exponential-logarithm-inverses',
        solveUsingExponentialLogarithmInversesBuilder,
        exponentialLogarithmInversesImplementation,
        'Require a choice of logarithmic or exponential form to solve for an unknown in the given'
        + ' problem. The solution shows the inverse step and checks base and argument restrictions.'
    )
];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [];
