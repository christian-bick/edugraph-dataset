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

const interpretExpressionPartsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicExpression, Scope.SymbolicAlgebraicRepresentation,
        Scope.VerbalAlgebraicRepresentation, Ability.Interpretation, Ability.TextualReception
    ])
    .applyLabelVariants([[Area.Term], [Area.Factor], [Area.Coefficient]]);

const interpretCompositeQuantityBuilder = new DatasetPermutationBuilder().addLabels([
    Area.AlgebraicExpression, Area.Subexpression, Scope.SymbolicAlgebraicRepresentation,
    Scope.VerbalAlgebraicRepresentation, Ability.Interpretation, Ability.TextualReception
]);

const identifyStructuralRewriteBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.AlgebraicExpression, Area.AlgebraicEquivalence, Scope.SymbolicAlgebraicRepresentation,
        Ability.ProcedureIdentification
    ])
    .applyLabelVariants([
        [],
        [Area.DistributingLinearCombinations],
        [Area.DifferenceOfSquaresIdentity],
        [Area.BinomialSquareIdentities]
    ]);

const factorToRevealZerosBuilder = new DatasetPermutationBuilder().addLabels([
    Area.AlgebraicFactorization, Area.QuadraticExpressionDependence, Area.FunctionZeros,
    Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution, Ability.Interpretation
]);

const completeSquareForExtremumBuilder = new DatasetPermutationBuilder().addLabels([
    Area.CompletingSquare, Area.QuadraticExpressionDependence, Area.FunctionExtrema,
    Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution, Ability.Interpretation
]);

const rewriteExponentialFunctionBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ExponentialRewriting, Area.ExponentialExpressionDependence, Area.ExponentLaws,
        Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution, Ability.Interpretation
    ])
    .applyLabelVariants([[], [Scope.FractionExponent]]);

const deriveFiniteGeometricSumBuilder = new DatasetPermutationBuilder().addLabels([
    Area.FiniteGeometricSum, Scope.SymbolicAlgebraicRepresentation, Ability.LogicalInference,
    Ability.Formalization
]);

const applyFiniteGeometricSumBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.FiniteGeometricSum, Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution
    ])
    .applyLabelVariants([[], [Scope.VerbalAlgebraicRepresentation, Ability.TextualReception]]);

const contextualExpressionInterpretationImplementation = defineImplementationPackage({
    id: 'contextual-expression-interpretation',
    description: 'Interpret the roles of named parts of expressions in quantitative situations.',
    generators: [
        {module: 'contextual-algebra-expressions', strategy: 'new'}
    ],
    views: [
        {module: 'algebra-contextual-part-interpretation', strategy: 'new'}
    ]
});

const identifyStructuralExpressionRewritesImplementation = defineImplementationPackage({
    id: 'identify-structural-expression-rewrites',
    description: 'Recognize an expression structure and select a corresponding equivalent rewrite.',
    generators: [
        {module: 'algebra-expression-equivalence', strategy: 'reuse'},
        {module: 'polynomial-forms', strategy: 'reuse'}
    ],
    views: [
        {module: 'algebra-identify-structural-rewrite', strategy: 'new'}
    ]
});

const quadraticFormsAndFunctionPropertiesImplementation = defineImplementationPackage({
    id: 'quadratic-forms-and-function-properties',
    description: 'Rewrite a quadratic to reveal its zeros or its extremum.',
    generators: [
        {module: 'quadratic-equations', strategy: 'reuse'}
    ],
    views: [
        {module: 'quadratic-form-property-reveal', strategy: 'new'}
    ]
});

const rewriteExponentialFunctionPropertiesImplementation = defineImplementationPackage({
    id: 'rewrite-exponential-function-properties',
    description: 'Write equivalent exponential expressions and interpret the factor for a new'
        + ' interval.',
    generators: [
        {module: 'exponential-function-forms', strategy: 'new'}
    ],
    views: [
        {module: 'exponential-form-interpretation', strategy: 'new'}
    ]
});

const finiteGeometricSumsImplementation = defineImplementationPackage({
    id: 'finite-geometric-sums',
    description: 'Derive the finite geometric sum and use it to solve a problem.',
    generators: [
        {module: 'indexed-sequences', strategy: 'reuse'}
    ],
    views: [
        {module: 'finite-geometric-sum-derivation', strategy: 'new'},
        {module: 'finite-geometric-sum-application', strategy: 'new'}
    ]
});

export const spec: CompetencyTarget[] = [];

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos(
        'A-SSE.A.1a-interpret-expression-parts',
        interpretExpressionPartsBuilder,
        contextualExpressionInterpretationImplementation,
        'Show a situation, a matching expression and an identified part. In a rental charge, for'
        + ' example, explain what the entire duration-dependent term contributes, or what its'
        + ' coefficient measures in currency per hour. Vary the role being interpreted.'
    ),
    ...toImplementationTodos(
        'A-SSE.A.1b-interpret-composite-quantity',
        interpretCompositeQuantityBuilder,
        contextualExpressionInterpretationImplementation,
        'Give a situation defining the symbols and ask which whole expression acts as a unit and'
        + ' what it does in context. For a balance P(1+r)^n, explain that (1+r)^n is the accumulated'
        + ' multiplier and why changing the principal alone leaves that multiplier fixed. Include'
        + ' structures other than powers.'
    ),
    ...toImplementationTodos(
        'A-SSE.A.2-identify-structural-rewrite',
        identifyStructuralRewriteBuilder,
        identifyStructuralExpressionRewritesImplementation,
        'Give an expression without prescribing the identity. Ask for a possible equivalent rewrite'
        + ' and the feature that makes it available. For example, recognize the squares of x² and y² in'
        + ' x⁴ − y⁴ and write (x² − y²)(x² + y²). Accept other valid rewrites that meet the prompt.'
    ),
    ...toImplementationTodos(
        'A-SSE.B.3a-factor-to-reveal-zeros',
        factorToRevealZerosBuilder,
        quadraticFormsAndFunctionPropertiesImplementation,
        'Present a quadratic function and its domain in expanded form. Ask for a form that reveals'
        + ' its zeros. Show an equivalent product, set each factor to zero, and identify all admissible'
        + ' inputs. Include a repeated factor and distinguish its single distinct zero.'
    ),
    ...toImplementationTodos(
        'A-SSE.B.3b-complete-square-for-extremum',
        completeSquareForExtremumBuilder,
        quadraticFormsAndFunctionPropertiesImplementation,
        'From the original quadratic find an equivalent a(x−h)²+k. Explain how the sign of a'
        + ' determines maximum or minimum and report the extremal value k separately from the input h,'
        + ' on a stated domain containing h.'
    ),
    ...toImplementationTodos(
        'A-SSE.B.3c-rewrite-exponential-function',
        rewriteExponentialFunctionBuilder,
        rewriteExponentialFunctionPropertiesImplementation,
        'Ask for a form exposing a specified growth or decay factor. Preserve the same function of'
        + ' the input and explain the new factor\'s time interval. For an annual factor of 1.15 the'
        + ' exact monthly factor is 1.15^(1/12), so the monthly rate is that factor minus one.'
        + ' Distinguish exact equality from rounded approximation.'
    ),
    ...toImplementationTodos(
        'A-SSE.B.4-derive-finite-geometric-sum',
        deriveFiniteGeometricSumBuilder,
        finiteGeometricSumsImplementation,
        'Display a general finite progression and ask for a justified formula. A solution may align'
        + ' S and rS, cancel equal powers, and divide by 1−r, explicitly using r ≠ 1 and a positive'
        + ' integer number of terms.'
    ),
    ...toImplementationTodos(
        'A-SSE.B.4-apply-finite-geometric-sum',
        applyFiniteGeometricSumBuilder,
        finiteGeometricSumsImplementation,
        'Identify the first term, ratio and number of terms, and use the finite formula. A word'
        + ' problem must depend on its narrative. For a mortgage, specify timing, reconcile principal'
        + ' with the present value of the finite payment stream and solve for the payment. Other cases'
        + ' may ask for the total.'
    )
];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [];
