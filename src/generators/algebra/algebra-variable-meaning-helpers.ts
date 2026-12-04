import {GeneratorValidationError} from '../../lib/errors.ts';
import type {AffineExpression, AlgebraVariableMeaningProblem, CommonAffineDomain, VariableMeaningDomain,
    VariableMeaningQuantity, VariableMeaningSymbol} from '../../types/problems.ts';
import {equalAffineNormalForms, normalizeAffineExpression} from './algebra-affine-helpers.ts';
import {buildStatementAssignmentCheck} from './algebra-statement-core-helpers.ts';
import {isNamedVariableDomain, allRationals, inspectVariableMeaningCore, variableMeaningDifferences, variableMeaningEquation,
    variableMeaningAmbientDomain} from '../../types/problem-guards/algebra-variable-meaning.ts';
import type {VariableMeaningCore} from '../../types/problem-guards/algebra-variable-meaning.ts';
import {withAlgebraValidation} from './algebra-validation.ts';
import {isRecord, isDenseArray} from '../../types/problem-guards/values.ts';

export type VariableMeaningExpressionInput = Readonly<Pick<AffineExpression, 'expressionId' | 'root'>>;
export type VariableMeaningBuildInput = Readonly<{
    domain: VariableMeaningDomain;
    symbol: VariableMeaningSymbol;
    quantity: VariableMeaningQuantity;
    expressions: readonly [VariableMeaningExpressionInput, VariableMeaningExpressionInput];
    role: 'particular-unknown' | 'arbitrary-generalized-number';
}>;
const fail = (message: string): never => { throw new GeneratorValidationError('algebra-variable-models', message); };
const require: (condition: unknown, message?: string) => asserts condition = (condition, message = 'Invalid exact variable-meaning evidence.') => {
    if (!condition) fail(message);
};

/** Derive quantified meaning from original syntax; no complete old exercise model is manufactured. */
export const buildAlgebraVariableMeaningProblem = withAlgebraValidation('algebra-variable-models', (input: VariableMeaningBuildInput): AlgebraVariableMeaningProblem => {
    require(isRecord(input) && isNamedVariableDomain(input.domain) && isRecord(input.symbol));
    require(isDenseArray(input.expressions) && input.expressions.length === 2 && input.expressions.every(isRecord));
    const proofDomain: CommonAffineDomain = {domainId: `${input.domain.domainId}:rational-proof`, kind: 'independent-rational-variables',
        symbols: [{...input.symbol, domain: allRationals()}]};
    const expressions = input.expressions.map(expression => ({...expression, domainId: proofDomain.domainId})) as unknown as VariableMeaningCore['expressions'];
    const core = inspectVariableMeaningCore({domain: input.domain, symbol: input.symbol, quantity: input.quantity, proofDomain, expressions,
        relation: {leftExpressionId: expressions[0].expressionId, rightExpressionId: expressions[1].expressionId}});
    const leftNormalization = normalizeAffineExpression(expressions[0], proofDomain), rightNormalization = normalizeAffineExpression(expressions[1], proofDomain);
    if (input.role === 'particular-unknown') {
        const evidence = variableMeaningDifferences(core, leftNormalization, rightNormalization), uniqueValue = evidence.inverseArithmetic.result;
        const notation = uniqueValue.denominator === 1 ? {kind: 'integer' as const, numeral: String(uniqueValue.numerator)}
            : {kind: 'fraction' as const, ...uniqueValue};
        const verification = buildStatementAssignmentCheck(variableMeaningEquation(core), core.symbol, variableMeaningAmbientDomain(), {symbolId: core.symbol.symbolId, value: uniqueValue, notation});
        require(verification.comparison.truth);
        return {kind: 'algebra-variable-models', ...core, role: {kind: 'particular-unknown', situation: 'one-fixed-situation',
            uniqueValueWitness: {leftNormalization, rightNormalization, ...evidence, uniqueValue, verification}}};
    }
    require(input.role === 'arbitrary-generalized-number' && equalAffineNormalForms(leftNormalization.rootNormalForm, rightNormalization.rootNormalForm),
        'A universal claim requires identical complete affine maps.');
    return {kind: 'algebra-variable-models', ...core, role: {kind: 'arbitrary-generalized-number', quantifier: 'for-every-domain-member',
        universalProof: {domainId: proofDomain.domainId, leftExpressionId: expressions[0].expressionId, rightExpressionId: expressions[1].expressionId,
            leftNormalization, rightNormalization, commonNormalForm: leftNormalization.rootNormalForm}, domainInclusion: 'named-domain-subset-of-rationals'}};
});
