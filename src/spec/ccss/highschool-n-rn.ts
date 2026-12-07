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

// The Real Number System (N-RN)

const deriveRationalExponentMeaningBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ExponentLaws,
    Area.Root,
    Area.RootIndex,
    Scope.IntegerExponent,
    Scope.FractionExponent,
    Ability.DeductiveReasoning,
    Ability.TextualArticulation
]);

const rewriteRadicalsAndRationalPowersBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ExponentLaws,
    Area.RootIndex,
    Scope.FractionExponent,
    Ability.ProcedureExecution
]).applyLabelVariants([
    [Area.ArithmeticExpression],
    [Area.AlgebraicExpression, Area.AlgebraicEquivalence]
]);

const explainRationalSumClosureBuilder = new DatasetPermutationBuilder().addLabels([
    Area.OperationClosure,
    Area.Addition,
    Area.RationalNumberCharacterization,
    Scope.RationalNumbers,
    Scope.DirectProof,
    Ability.DeductiveReasoning,
    Ability.TextualArticulation
]);

const explainRationalProductClosureBuilder = new DatasetPermutationBuilder().addLabels([
    Area.OperationClosure,
    Area.Multiplication,
    Area.RationalNumberCharacterization,
    Scope.RationalNumbers,
    Scope.DirectProof,
    Ability.DeductiveReasoning,
    Ability.TextualArticulation
]);

const explainMixedSumIrrationalityBuilder = new DatasetPermutationBuilder().addLabels([
    Area.NumberOperationResultTypes,
    Area.Addition,
    Area.RationalNumberCharacterization,
    Scope.RationalNumbers,
    Scope.IrrationalNumbers,
    Scope.ProofByContradiction,
    Ability.DeductiveReasoning,
    Ability.TextualArticulation
]);

const explainMixedProductIrrationalityBuilder = new DatasetPermutationBuilder().addLabels([
    Area.NumberOperationResultTypes,
    Area.Multiplication,
    Area.RationalNumberCharacterization,
    Scope.RationalNumbers,
    Scope.IrrationalNumbers,
    Scope.ProofByContradiction,
    Ability.DeductiveReasoning,
    Ability.TextualArticulation
]);

const realRationalExponentRelations = defineImplementationPackage({
    id: 'real-rational-exponent-relations',
    description:
        'Connect roots and rational powers on their real domains, then use exponent laws to derive the'
        + ' definition or rewrite an expression.',
    generators: [{module: 'real-rational-power-relations', strategy: 'new'}],
    views: [
        {module: 'rational-exponent-definition-explanation', strategy: 'new'},
        {module: 'radical-rational-power-rewrite', strategy: 'new'}
    ]
});

const rationalIrrationalOperationResults = defineImplementationPackage({
    id: 'rational-irrational-operation-results',
    description:
        'Prove closure under rational addition and multiplication and classify sums or products with'
        + ' one irrational operand.',
    generators: [{module: 'real-number-operation-results', strategy: 'new'}],
    views: [{module: 'number-operation-result-proof', strategy: 'new'}]
});

export const spec: CompetencyTarget[] = [];

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos(
        'N-RN.A.1-derive-rational-exponent-meaning', deriveRationalExponentMeaningBuilder, realRationalExponentRelations,
        'Ask why the proposed power must be the stated real root. For example, for positive a and'
        + ' integers m, n with n > 1, the power-of-a-power law gives (a^(m/n))^n = a^m. Explain why the'
        + ' unique positive nth root then determines a^(m/n). Show the radical, its index and the'
        + ' applicable domain. Require the learner to justify the conclusion in words.'
    ),
    ...toImplementationTodos(
        'N-RN.A.2-rewrite-radicals-and-rational-powers', rewriteRadicalsAndRationalPowersBuilder, realRationalExponentRelations,
        'Display an original expression and request an equivalent form using an exponent law. For'
        + ' example, combine ∛4 · 4^(1/2) as 4^(5/6), or simplify √x · x^(1/3) as x^(5/6) for x ≥ 0. Show'
        + ' which denominator gives the root index and keep the original real domain. Include conversion'
        + ' back to a radical.'
    ),
    ...toImplementationTodos(
        'N-RN.B.3-explain-rational-sum-closure', explainRationalSumClosureBuilder, rationalIrrationalOperationResults,
        'Ask for a general explanation. For arbitrary integer quotients a/b and c/d with b,d ≠ 0, form'
        + ' (ad + bc)/(bd) and justify that its numerator is an integer and its denominator a nonzero'
        + ' integer. Require the learner to justify the conclusion in words.'
    ),
    ...toImplementationTodos(
        'N-RN.B.3-explain-rational-product-closure', explainRationalProductClosureBuilder, rationalIrrationalOperationResults,
        'Ask why multiplying arbitrary rational numbers gives another rational. Establish (a/b)(c/d) ='
        + ' ac/(bd) with integer numerator and nonzero integer denominator, including the case of a zero'
        + ' numerator. Require the learner to justify the conclusion in words.'
    ),
    ...toImplementationTodos(
        'N-RN.B.3-explain-mixed-sum-irrationality', explainMixedSumIrrationalityBuilder, rationalIrrationalOperationResults,
        'Given rational r and irrational x, explain why a rational sum s would force x = s − r to be'
        + ' rational. A proof must connect closure of rational differences to the contradiction with the'
        + ' hypothesis. Require the learner to justify the conclusion in words.'
    ),
    ...toImplementationTodos(
        'N-RN.B.3-explain-mixed-product-irrationality', explainMixedProductIrrationalityBuilder, rationalIrrationalOperationResults,
        'State that r is rational and nonzero and x is irrational. A rational product p would give'
        + ' rational x = p/r. Require an explanation of where r ≠ 0 enters and why the conclusion fails at'
        + ' r = 0. Require the learner to justify the conclusion in words.'
    )
];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [];
