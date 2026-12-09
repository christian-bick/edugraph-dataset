import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {toTargets} from '../../lib/dataset-permutation-builder.ts';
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

export const spec: CompetencyTarget[] = [
    ...toTargets(
        'A-APR.A.1-add-polynomials',
        addPolynomialsBuilder,
        'Combine two displayed polynomials into one sum by collecting like powers, including missing'
        + ' powers and cancellation.'
    ),
    ...toTargets(
        'A-APR.A.1-subtract-polynomials',
        subtractPolynomialsBuilder,
        'Subtract an entire grouped polynomial, preserving each sign when collecting like powers. Show'
        + ' the operands, subtraction and resulting polynomial.'
    ),
    ...toTargets(
        'A-APR.A.1-multiply-polynomials',
        multiplyPolynomialsBuilder,
        'Expand the product of the displayed polynomial factors, combine like powers and give the'
        + ' resulting polynomial. Include products of nonconstant factors.'
    ),
    ...toTargets(
        'A-APR.A.1-polynomial-closure',
        polynomialClosureBuilder,
        'Compare integer and polynomial sums, differences and products. Show why the resulting terms'
        + ' still have nonnegative integer exponents and coefficients in the stated system. A numerical'
        + ' example alone cannot establish closure.'
    ),
    ...toTargets(
        'A-APR.B.2-interpret-remainder-factor-theorems',
        interpretRemainderFactorTheoremsBuilder,
        'Explain why substituting a in p(x) = (x − a)q(x) + r gives p(a) = r and how r = 0'
        + ' characterizes divisibility in both directions.'
    ),
    ...toTargets(
        'A-APR.B.2-find-remainder-by-evaluation',
        findRemainderByEvaluationBuilder,
        'Given p, a and divisor x − a, substitute the signed value a and give the resulting value as'
        + ' the remainder. Include nonzero remainders.'
    ),
    ...toTargets(
        'A-APR.B.2-test-polynomial-factor',
        testPolynomialFactorBuilder,
        'Decide whether x − a divides p from p(a), or infer p(a) = 0 from the given divisibility.'
        + ' Show the premise and the conclusion, including negative decisions where appropriate.'
    ),
    ...toTargets(
        'A-APR.C.5-interpret-binomial-expansion',
        interpretBinomialExpansionBuilder,
        'Explain how the index k determines the coefficient and complementary exponents in each'
        + ' term, from the first pure power to the last. Identify the allowed n.'
    ),
    ...toTargets(
        'A-APR.C.5-apply-binomial-expansion',
        applyBinomialExpansionBuilder,
        'For a given positive integer n, select the appropriate binomial coefficients and write all'
        + ' terms with complementary exponents. A row of Pascal’s triangle or binomial coefficient'
        + ' notation can supply the coefficients.'
    ),
    ...toTargets(
        'A-APR.D.6-write-quotient-plus-remainder',
        writeQuotientPlusRemainderBuilder,
        'From a(x)/b(x), write q(x) + r(x)/b(x), verify a = bq + r and the degree condition (or r ='
        + ' 0), and retain all original exclusions. In a CAS case the exercise shows a meaningful'
        + ' symbolic division command or transcript from which the learner obtains the requested form.'
    ),
    ...toTargets(
        'A-APR.D.7-add-rational-expressions',
        addRationalExpressionsBuilder,
        'Add the displayed quotients, construct a common denominator when needed, and retain every'
        + ' original denominator exclusion after simplifying.'
    ),
    ...toTargets(
        'A-APR.D.7-subtract-rational-expressions',
        subtractRationalExpressionsBuilder,
        'Subtract the displayed quotients using a common denominator, distribute the subtraction over'
        + ' the subtracted numerator, and retain the original admissible inputs.'
    ),
    ...toTargets(
        'A-APR.D.7-multiply-rational-expressions',
        multiplyRationalExpressionsBuilder,
        'Treat both rational expressions as factors, simplify their product and indicate the original'
        + ' excluded inputs even if a denominator factor cancels.'
    ),
    ...toTargets(
        'A-APR.D.7-divide-rational-expressions',
        divideRationalExpressionsBuilder,
        'Form the quotient of the displayed rational expressions using the reciprocal of the divisor.'
        + ' Preserve exclusions from both original denominators and exclude inputs making the divisor zero.'
    ),
    ...toTargets(
        'A-APR.B.3-identify-zeros-from-factors',
        identifyZerosFromFactorsBuilder,
        'Use a supplied factorization to list every zero in the stated domain. Record a repeated'
        + ' zero once in the set and handle factors with no zeros in that domain.'
    ),
    ...toTargets(
        'A-APR.C.4-prove-polynomial-identity',
        provePolynomialIdentityBuilder,
        'Establish equality for every permitted input by giving a chain of equalities valid over the'
        + ' stated domain. A worked instance can illustrate the conclusion after the proof.'
    ),
    ...toTargets(
        'A-APR.C.4-describe-identity-consequence',
        describeIdentityConsequenceBuilder,
        'Use a supplied identity to explain a numerical relationship. The general task can explain'
        + ' why substituting any admissible integers into a triple-generating formula works. The'
        + ' substitution variant gives specific inputs and asks which numbers stand in the relationship'
        + ' and why.'
    ),
    ...toTargets(
        'A-APR.D.7-rational-expression-closure',
        rationalExpressionClosureBuilder,
        'Compare quotients of integers with quotients of polynomials. Write the general sum,'
        + ' difference, product and quotient as rational expressions, specifying original exclusions'
        + ' and requiring a nonzero divisor expression for division.'
    ),
    ...toTargets(
        'A-APR.B.3-sketch-polynomial-from-zeros',
        sketchPolynomialFromZerosBuilder,
        'Given the factored polynomial and its real zeros, construct a qualitative graph on axes.'
        + ' Place each intercept and make signs, crossings or touches, and the tails consistent with'
        + ' the factors and leading coefficient.'
    )
];

export const implementationTodos: ImplementationTodo[] = [];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [];
