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

const addPolynomialsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.PolynomialExpressionDependence, Area.AlgebraicExpressionAddition, Ability.ProcedureExecution
]);

const subtractPolynomialsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.PolynomialExpressionDependence, Area.AlgebraicExpressionSubtraction, Ability.ProcedureExecution
]);

const multiplyPolynomialsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.PolynomialExpressionDependence, Area.AlgebraicExpressionMultiplication, Ability.ProcedureExecution
]);

const addRationalExpressionsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RationalExpressionDependence, Area.Denominator, Area.AlgebraicExpressionAddition,
    Ability.ProcedureExecution
]);

const subtractRationalExpressionsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RationalExpressionDependence, Area.Denominator, Area.AlgebraicExpressionSubtraction,
    Ability.ProcedureExecution
]);

const multiplyRationalExpressionsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RationalExpressionDependence, Area.Denominator, Area.AlgebraicExpressionMultiplication,
    Ability.ProcedureExecution
]);

const divideRationalExpressionsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RationalExpressionDependence, Area.Denominator, Area.AlgebraicExpressionDivision,
    Ability.ProcedureExecution
]);

const polynomialClosureBuilder = new DatasetPermutationBuilder().addLabels([
    Area.PolynomialExpressionDependence, Area.OperationClosure, Scope.IntegerNumbers,
    Ability.ConceptGeneralization
]);

const interpretRemainderFactorTheoremsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.PolynomialRemainderTheorem, Area.PolynomialFactorTheorem, Scope.SingleVariable,
    Ability.Interpretation
]);

const findRemainderByEvaluationBuilder = new DatasetPermutationBuilder().addLabels([
    Area.PolynomialRemainderTheorem, Area.NumericSubstitution, Scope.SingleVariable,
    Ability.ProcedureExecution
]);

const testPolynomialFactorBuilder = new DatasetPermutationBuilder().addLabels([
    Area.PolynomialFactorTheorem, Scope.SingleVariable, Ability.LogicalInference
]);

const identifyZerosFromFactorsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.PolynomialExpressionDependence, Area.PolynomialFactorTheorem, Area.FunctionZeros,
    Scope.SingleVariable, Ability.LogicalInference
]);

const sketchPolynomialFromZerosBuilder = new DatasetPermutationBuilder().addLabels([
    Area.PolynomialExpressionDependence, Area.FunctionZeros, Scope.CartesianCoordinateSystem,
    Scope.GraphicalAlgebraicRepresentation, Ability.VisualArticulation
]);

const provePolynomialIdentityBuilder = new DatasetPermutationBuilder().addLabels([
    Area.PolynomialRewriting, Scope.DirectProof, Ability.DeductiveReasoning
]);

const describeIdentityConsequenceBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.PolynomialRewriting, Ability.Interpretation
    ])
    .applyLabelVariants([[], [Area.NumericSubstitution]]);

const interpretBinomialExpansionBuilder = new DatasetPermutationBuilder().addLabels([
    Area.BinomialTheorem, Scope.IntegerExponent, Scope.PositiveExponent, Ability.Interpretation
]);

const applyBinomialExpansionBuilder = new DatasetPermutationBuilder().addLabels([
    Area.BinomialTheorem, Scope.IntegerExponent, Scope.PositiveExponent, Ability.ProcedureExecution
]);

const writeQuotientPlusRemainderBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.PolynomialDivision, Area.RationalExpressionDependence, Scope.SingleVariable,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([[], [Scope.DigitalAlgebraTool]]);

const rationalExpressionClosureBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RationalExpressionDependence, Area.OperationClosure, Scope.RationalNumbers,
    Ability.ConceptGeneralization
]);

const polynomialOperationsAndClosureImplementation = defineImplementationPackage({
    id: 'polynomial-operations-and-closure',
    description: 'Calculate sums, differences and products of polynomials and explain closure'
        + ' over the coefficient ring.',
    generators: [
        {module: 'polynomial-operation-relations', strategy: 'new'}
    ],
    views: [
        {module: 'polynomial-closure-explanation', strategy: 'new'},
        {module: 'polynomial-operation-calculation', strategy: 'new'}
    ]
});

const polynomialDivisionAndDivisibilityImplementation = defineImplementationPackage({
    id: 'polynomial-division-and-divisibility',
    description: 'Relate polynomial values to remainders and factors, and write'
        + ' quotient-plus-remainder forms.',
    generators: [
        {module: 'polynomial-division-relations', strategy: 'new'}
    ],
    views: [
        {module: 'polynomial-remainder-factor-explanation', strategy: 'new'},
        {module: 'polynomial-remainder-evaluation', strategy: 'new'},
        {module: 'polynomial-factor-test', strategy: 'new'},
        {module: 'polynomial-division-rewrite', strategy: 'new'}
    ]
});

const factoredPolynomialZerosAndGraphsImplementation = defineImplementationPackage({
    id: 'factored-polynomial-zeros-and-graphs',
    description: 'Use factors to recover all zeros and to make a qualitative polynomial sketch.',
    generators: [
        {module: 'polynomial-forms', strategy: 'new'}
    ],
    views: [
        {module: 'factored-polynomial-zeros', strategy: 'new'},
        {module: 'symbolic-function-graphing', strategy: 'reuse'}
    ]
});

const polynomialIdentityReasoningImplementation = defineImplementationPackage({
    id: 'polynomial-identity-reasoning',
    description: 'Prove polynomial identities and interpret the numerical relationships they imply.',
    generators: [
        {module: 'polynomial-forms', strategy: 'new'}
    ],
    views: [
        {module: 'polynomial-identity-proof', strategy: 'new'},
        {module: 'polynomial-identity-consequence', strategy: 'new'}
    ]
});

const binomialTheoremExpansionsImplementation = defineImplementationPackage({
    id: 'binomial-theorem-expansions',
    description: 'Explain and apply the coefficient and exponent patterns of the Binomial Theorem.',
    generators: [
        {module: 'binomial-expansions', strategy: 'new'}
    ],
    views: [
        {module: 'binomial-expansion-interpretation', strategy: 'new'},
        {module: 'binomial-expansion-execution', strategy: 'new'}
    ]
});

const rationalExpressionOperationsAndClosureImplementation = defineImplementationPackage({
    id: 'rational-expression-operations-and-closure',
    description: 'Perform operations on rational expressions over their original domains and explain closure.',
    generators: [
        {module: 'rational-expression-operations', strategy: 'new'}
    ],
    views: [
        {module: 'rational-expression-closure-explanation', strategy: 'new'},
        {module: 'rational-expression-calculation', strategy: 'new'}
    ]
});

export const spec: CompetencyTarget[] = [];

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos(
        'A-APR.A.1-add-polynomials',
        addPolynomialsBuilder,
        polynomialOperationsAndClosureImplementation,
        'Combine two displayed polynomials into one sum by collecting like powers, including missing'
        + ' powers and cancellation.'
    ),
    ...toImplementationTodos(
        'A-APR.A.1-subtract-polynomials',
        subtractPolynomialsBuilder,
        polynomialOperationsAndClosureImplementation,
        'Subtract an entire grouped polynomial, preserving each sign when collecting like powers. Show'
        + ' the operands, subtraction and resulting polynomial.'
    ),
    ...toImplementationTodos(
        'A-APR.A.1-multiply-polynomials',
        multiplyPolynomialsBuilder,
        polynomialOperationsAndClosureImplementation,
        'Expand the product of the displayed polynomial factors, combine like powers and give the'
        + ' resulting polynomial. Include products of nonconstant factors.'
    ),
    ...toImplementationTodos(
        'A-APR.D.7-add-rational-expressions',
        addRationalExpressionsBuilder,
        rationalExpressionOperationsAndClosureImplementation,
        'Add the displayed quotients, construct a common denominator when needed, and retain every'
        + ' original denominator exclusion after simplifying.'
    ),
    ...toImplementationTodos(
        'A-APR.D.7-subtract-rational-expressions',
        subtractRationalExpressionsBuilder,
        rationalExpressionOperationsAndClosureImplementation,
        'Subtract the displayed quotients using a common denominator, distribute the subtraction over'
        + ' the subtracted numerator, and retain the original admissible inputs.'
    ),
    ...toImplementationTodos(
        'A-APR.D.7-multiply-rational-expressions',
        multiplyRationalExpressionsBuilder,
        rationalExpressionOperationsAndClosureImplementation,
        'Treat both rational expressions as factors, simplify their product and indicate the original'
        + ' excluded inputs even if a denominator factor cancels.'
    ),
    ...toImplementationTodos(
        'A-APR.D.7-divide-rational-expressions',
        divideRationalExpressionsBuilder,
        rationalExpressionOperationsAndClosureImplementation,
        'Form the quotient of the displayed rational expressions using the reciprocal of the divisor.'
        + ' Preserve exclusions from both original denominators and exclude inputs making the divisor zero.'
    ),
    ...toImplementationTodos(
        'A-APR.A.1-polynomial-closure',
        polynomialClosureBuilder,
        polynomialOperationsAndClosureImplementation,
        'Compare integer and polynomial sums, differences and products. Show why the resulting terms'
        + ' still have nonnegative integer exponents and coefficients in the stated system. A numerical'
        + ' example alone cannot establish closure.'
    ),
    ...toImplementationTodos(
        'A-APR.B.2-interpret-remainder-factor-theorems',
        interpretRemainderFactorTheoremsBuilder,
        polynomialDivisionAndDivisibilityImplementation,
        'Explain why substituting a in p(x) = (x − a)q(x) + r gives p(a) = r and how r = 0'
        + ' characterizes divisibility in both directions.'
    ),
    ...toImplementationTodos(
        'A-APR.B.2-find-remainder-by-evaluation',
        findRemainderByEvaluationBuilder,
        polynomialDivisionAndDivisibilityImplementation,
        'Given p, a and divisor x − a, substitute the signed value a and give the resulting value as'
        + ' the remainder. Include nonzero remainders.'
    ),
    ...toImplementationTodos(
        'A-APR.B.2-test-polynomial-factor',
        testPolynomialFactorBuilder,
        polynomialDivisionAndDivisibilityImplementation,
        'Decide whether x − a divides p from p(a), or infer p(a) = 0 from the given divisibility.'
        + ' Show the premise and the conclusion, including negative decisions where appropriate.'
    ),
    ...toImplementationTodos(
        'A-APR.B.3-identify-zeros-from-factors',
        identifyZerosFromFactorsBuilder,
        factoredPolynomialZerosAndGraphsImplementation,
        'Use a supplied factorization to list every zero in the stated domain. Record a repeated'
        + ' zero once in the set and handle factors with no zeros in that domain.'
    ),
    ...toImplementationTodos(
        'A-APR.B.3-sketch-polynomial-from-zeros',
        sketchPolynomialFromZerosBuilder,
        factoredPolynomialZerosAndGraphsImplementation,
        'Given the factored polynomial and its real zeros, construct a qualitative graph on axes.'
        + ' Place each intercept and make signs, crossings or touches, and the tails consistent with'
        + ' the factors and leading coefficient.'
    ),
    ...toImplementationTodos(
        'A-APR.C.4-prove-polynomial-identity',
        provePolynomialIdentityBuilder,
        polynomialIdentityReasoningImplementation,
        'Establish equality for every permitted input by giving a chain of equalities valid over the'
        + ' stated domain. A worked instance can illustrate the conclusion after the proof.'
    ),
    ...toImplementationTodos(
        'A-APR.C.4-describe-identity-consequence',
        describeIdentityConsequenceBuilder,
        polynomialIdentityReasoningImplementation,
        'Use a supplied identity to explain a numerical relationship. The general task can explain'
        + ' why substituting any admissible integers into a triple-generating formula works. The'
        + ' substitution variant gives specific inputs and asks which numbers stand in the relationship'
        + ' and why.'
    ),
    ...toImplementationTodos(
        'A-APR.C.5-interpret-binomial-expansion',
        interpretBinomialExpansionBuilder,
        binomialTheoremExpansionsImplementation,
        'Explain how the index k determines the coefficient and complementary exponents in each'
        + ' term, from the first pure power to the last. Identify the allowed n.'
    ),
    ...toImplementationTodos(
        'A-APR.C.5-apply-binomial-expansion',
        applyBinomialExpansionBuilder,
        binomialTheoremExpansionsImplementation,
        'For a given positive integer n, select the appropriate binomial coefficients and write all'
        + ' terms with complementary exponents. A row of Pascal’s triangle or binomial coefficient'
        + ' notation can supply the coefficients.'
    ),
    ...toImplementationTodos(
        'A-APR.D.6-write-quotient-plus-remainder',
        writeQuotientPlusRemainderBuilder,
        polynomialDivisionAndDivisibilityImplementation,
        'From a(x)/b(x), write q(x) + r(x)/b(x), verify a = bq + r and the degree condition (or r ='
        + ' 0), and retain all original exclusions. In a CAS case the exercise shows a meaningful'
        + ' symbolic division command or transcript from which the learner obtains the requested form.'
    ),
    ...toImplementationTodos(
        'A-APR.D.7-rational-expression-closure',
        rationalExpressionClosureBuilder,
        rationalExpressionOperationsAndClosureImplementation,
        'Compare quotients of integers with quotients of polynomials. Write the general sum,'
        + ' difference, product and quotient as rational expressions, specifying original exclusions'
        + ' and requiring a nonzero divisor expression for division.'
    )
];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [];
