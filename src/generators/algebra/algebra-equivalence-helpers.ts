import {GeneratorValidationError} from '../../lib/errors.ts';
import type {AffineCounterexample, AffineExpression, AffineOccurrenceReplacement, AffineRewriteStep,
    AlgebraExpressionEquivalenceProblem, AlgebraicNotation, AlgebraicScalar, CommonAffineDomain, ExactAffineBinding,
    ExactAffineEvaluation, ExactAffineNormalForm} from '../../types/problems.ts';
import {buildExactNumericCalculation} from '../arithmetic/exact-numeric-calculation-helpers.ts';
import {equalAffineNormalForms, equalAffineScalars} from './algebra-affine-helpers.ts';
import type {AffineRewriteDescriptor, AffineExpressionRegistry} from '../../types/problem-guards/algebra-equivalence.ts';
import {normalFormCoefficient, substituteAffineBindings, registeredExpression, zeroScalar, one, indexAffineExpressions,
    deriveAffineRewriteStep, proveAffineIdentity} from '../../types/problem-guards/algebra-equivalence.ts';
import {withAlgebraValidation} from './algebra-validation.ts';
import {isRecord, isDenseArray} from '../../types/problem-guards/values.ts';

export type AlgebraEquivalenceBuildInput = Readonly<{
    domain: CommonAffineDomain;
    expressions: readonly [AffineExpression, AffineExpression, ...AffineExpression[]];
    sourceExpressionId: string;
    equivalentExpressionId: string;
    rewriteSteps: readonly [AffineRewriteDescriptor, ...AffineRewriteDescriptor[]];
    candidateExpressionId: string;
}>;
const fail = (message: string): never => { throw new GeneratorValidationError('algebra-expression-equivalence', message); };
const require = (condition: unknown, message = 'Invalid local affine rewrite.'): void => { if (!condition) fail(message); };
const notation = (value: AlgebraicScalar): AlgebraicNotation => value.denominator === 1 ? {kind: 'integer', numeral: String(value.numerator)}
    : {kind: 'fraction', numerator: value.numerator, denominator: value.denominator};
const numericPolicy = {domain: 'rational' as const, maximumAbsoluteValue: {numerator: Number.MAX_SAFE_INTEGER, denominator: 1},
    maximumNodes: Number.MAX_SAFE_INTEGER, maximumDepth: Number.MAX_SAFE_INTEGER, maximumExponent: 0};
function difference(left: ExactAffineNormalForm, right: ExactAffineNormalForm): Extract<AlgebraExpressionEquivalenceProblem['comparison'], {kind: 'not-equivalent'}>['differingComponent'] {
    const symbolId = !equalAffineScalars(left.constant, right.constant) ? null
        : [...new Set([...left.coefficients, ...right.coefficients].map(row => row.symbolId))].sort().find(id => !equalAffineScalars(normalFormCoefficient(left, id), normalFormCoefficient(right, id)));
    require(symbolId !== undefined, 'A counterexample needs genuinely different affine maps.');
    return {symbolId: symbolId!, sourceCoefficient: structuredClone(normalFormCoefficient(left, symbolId!)), candidateCoefficient: structuredClone(normalFormCoefficient(right, symbolId!))};
}
function evaluate(expression: AffineExpression, bindings: readonly ExactAffineBinding[]): ExactAffineEvaluation {
    const replacements: AffineOccurrenceReplacement[] = [], numeric = substituteAffineBindings(expression.root, new Map(bindings.map(binding => [binding.symbolId, binding])), replacements);
    return {sourceExpressionId: expression.expressionId, replacements, calculation: buildExactNumericCalculation(numeric, numericPolicy)};
}
function counterexample(values: AffineExpressionRegistry, domain: CommonAffineDomain, leftId: string, rightId: string): AffineCounterexample {
    const component = difference(registeredExpression(values, leftId).proof.rootNormalForm, registeredExpression(values, rightId).proof.rootNormalForm);
    // Keep canonical0/+1 output unchanged. A -1 basis can avoid otherwise unsafe stored intermediates.
    for (const basis of component.symbolId === null ? [zeroScalar] : [one, {numerator: -1, denominator: 1}]) {
        try {
            const bindings = domain.symbols.map(symbol => {
                const value = symbol.symbolId === component.symbolId ? basis : zeroScalar;
                return {symbolId: symbol.symbolId, value: structuredClone(value), notation: notation(value)};
            }) as [ExactAffineBinding, ...ExactAffineBinding[]];
            const left = evaluate(registeredExpression(values, leftId).expression, bindings), right = evaluate(registeredExpression(values, rightId).expression, bindings);
            require(!equalAffineScalars(left.calculation.finalValue, right.calculation.finalValue));
            return {domainId: domain.domainId, bindings, left, right, unequalValues: {left: structuredClone(left.calculation.finalValue), right: structuredClone(right.calculation.finalValue)}};
        } catch { /* Try only the other explicitly supported exact storage-safe construction. */ }
    }
    return fail('No supported exact counterexample assignment has safely representable numeric work.');
}

/** Derive local law witnesses and an exact universal verdict from literal syntax, never from a task/profile. */
export const buildAlgebraExpressionEquivalenceProblem = withAlgebraValidation('algebra-expression-equivalence', (input: AlgebraEquivalenceBuildInput): AlgebraExpressionEquivalenceProblem => {
    require(isRecord(input), 'Expected literal affine expression and rewrite inputs.');
    const values = indexAffineExpressions(input.expressions, input.domain), source = registeredExpression(values, input.sourceExpressionId);
    require(source.nodes.some(node => node.kind === 'variable'), 'The original expression must contain a declared variable.');
    require(isDenseArray(input.rewriteSteps) && input.rewriteSteps.length > 0);
    const steps = input.rewriteSteps.map(descriptor => deriveAffineRewriteStep(descriptor, values, input.domain));
    require(steps[0]!.beforeExpressionId === input.sourceExpressionId && steps.at(-1)!.afterExpressionId === input.equivalentExpressionId
        && steps.every((step, index) => index === 0 || steps[index - 1]!.afterExpressionId === step.beforeExpressionId), 'The rewrite chain must connect the source to its equivalent result.');
    const candidate = registeredExpression(values, input.candidateExpressionId), common = {sourceExpressionId: input.sourceExpressionId, candidateExpressionId: input.candidateExpressionId};
    const comparison: AlgebraExpressionEquivalenceProblem['comparison'] = equalAffineNormalForms(source.proof.rootNormalForm, candidate.proof.rootNormalForm)
        ? {...common, kind: 'equivalent', universalProof: proveAffineIdentity(values, input.domain, input.sourceExpressionId, input.candidateExpressionId)}
        : {...common, kind: 'not-equivalent', sourceNormalization: structuredClone(source.proof), candidateNormalization: structuredClone(candidate.proof),
            differingComponent: difference(source.proof.rootNormalForm, candidate.proof.rootNormalForm), counterexample: counterexample(values, input.domain, input.sourceExpressionId, input.candidateExpressionId)};
    return {kind: 'algebra-expression-equivalence', domain: structuredClone(input.domain), expressions: structuredClone(input.expressions), validIdentity: {
        sourceExpressionId: input.sourceExpressionId, equivalentExpressionId: input.equivalentExpressionId, steps: steps as [AffineRewriteStep, ...AffineRewriteStep[]],
        universalProof: proveAffineIdentity(values, input.domain, input.sourceExpressionId, input.equivalentExpressionId)}, comparison};
});
