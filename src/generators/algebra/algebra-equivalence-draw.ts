import {random} from '../../lib/random.ts';
import type {AffineExpression, AlgebraExpressionEquivalenceProblem, AlgebraicScalar, AlgebraScoreContextProblem,
    ArithmeticOperation, CommonAffineDomain, ExactSymbolicExpressionNode as Node} from '../../types/problems.ts';
import {makeSignedRational} from '../number/signed-rational-helpers.ts';
import type {AffineRewriteDescriptor} from '../../types/problem-guards/algebra-equivalence.ts';
import {buildAlgebraExpressionEquivalenceProblem} from './algebra-equivalence-helpers.ts';

export const q = (value: number): AlgebraicScalar => makeSignedRational(value, 1);
export const product = (a: AlgebraicScalar, b: AlgebraicScalar): AlgebraicScalar => makeSignedRational(a.numerator * b.numerator, a.denominator * b.denominator);
export const sum = (a: AlgebraicScalar, b: AlgebraicScalar): AlgebraicScalar => makeSignedRational(a.numerator * b.denominator + b.numerator * a.denominator, a.denominator * b.denominator);
export const number = (id: string, value: AlgebraicScalar): Node => ({id, kind: 'number', value,
    notation: value.denominator === 1 ? {kind: 'integer', numeral: String(value.numerator)} : {kind: 'fraction', ...value}});
export const variable = (id: string, symbolId = 'x'): Node => ({id, kind: 'variable', symbolId});
export const group = (id: string, expression: Node): Node => ({id, kind: 'group', expression});
export const binary = (id: string, operation: ArithmeticOperation, left: Node, right: Node): Node => ({id, kind: 'binary', operation, left, right});
export const term = (id: string, coefficient: AlgebraicScalar, atom: Node): Node => binary(id, 'multiplication', number(`${id}-coefficient`, coefficient), atom);
const declaration = (symbolId: string): CommonAffineDomain['symbols'][number] => ({symbolId, symbol: symbolId,
    domain: {kind: 'rational', lower: null, upper: null, excludedValues: []}});
export const domain = (names: readonly [string, ...string[]]): CommonAffineDomain => ({domainId: 'independent-rationals', kind: 'independent-rational-variables',
    symbols: [declaration(names[0]), ...names.slice(1).map(declaration)]});
export type MathematicalIdentity = {source: Node; rewritten: Node; symbols: readonly [string, ...string[]]; descriptor: Pick<AffineRewriteDescriptor, 'kind'> &
    {direction?: 'factored-to-expanded' | 'expanded-to-factored' | 'left-to-right' | 'right-to-left'}};

export function buildScoreNormalization(a: AlgebraicScalar, b: AlgebraicScalar, allowCounterexample: boolean): AlgebraScoreContextProblem {
    const source = binary('source-sum', 'addition', binary('source-product', 'multiplication', number('multiplier', a),
        group('source-group', binary('source-inner', 'addition', variable('first-x'), number('offset', b)))), variable('second-x'));
    const rewritten = binary('rewritten-sum', 'addition', term('rewritten-term', sum(a, q(1)), variable('first-x')), number('rewritten-constant', product(a, b)));
    return {...buildIdentity({source, rewritten, symbols: ['x'], descriptor: {kind: 'coefficient-normalization'}}, allowCounterexample),
        scoreContext: {scoreSymbolId: 'x', adjustmentMultiplier: a, preliminaryOffset: b}};
}

export function buildIdentity(identity: MathematicalIdentity, allowCounterexample: boolean): AlgebraExpressionEquivalenceProblem {
    const common = domain(identity.symbols);
    const source: AffineExpression = {expressionId: 'source', domainId: common.domainId, root: identity.source};
    const rewritten: AffineExpression = {expressionId: 'rewritten', domainId: common.domainId, root: identity.rewritten};
    const expressions: [AffineExpression, AffineExpression, ...AffineExpression[]] = [source, rewritten];
    const invalidCandidate = allowCounterexample && random() < 0.5;
    if (invalidCandidate) expressions.push({expressionId: 'candidate', domainId: common.domainId,
        root: binary('candidate-root', 'addition', structuredClone(identity.rewritten), random() < 0.5
            ? number('candidate-shift', q(1)) : variable('candidate-shift', identity.symbols[0]))});
    const descriptor = {...identity.descriptor, beforeExpressionId: source.expressionId, afterExpressionId: rewritten.expressionId,
        beforeSubtreeId: identity.source.id, afterSubtreeId: identity.rewritten.id} as AffineRewriteDescriptor;
    return buildAlgebraExpressionEquivalenceProblem({domain: common, expressions, sourceExpressionId: source.expressionId,
        equivalentExpressionId: rewritten.expressionId, rewriteSteps: [descriptor], candidateExpressionId: invalidCandidate ? 'candidate' : rewritten.expressionId});
}
