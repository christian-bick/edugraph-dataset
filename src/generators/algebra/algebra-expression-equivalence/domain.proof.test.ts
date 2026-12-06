import {expect, it} from 'vitest';
import type {AlgebraicScalar, ExactSymbolicExpressionNode as Node} from '../../../types/problems.ts';
import {isAlgebraExpressionEquivalenceProblem} from '../../../types/problem-guards/algebra-equivalence.ts';
import {buildGroupedCollection, buildRationalDistribution, collectionFrames, distributionFrames} from './generator.ts';

function containsFraction(node: Node): boolean {
    if (node.kind === 'number') return node.notation.kind === 'fraction' && node.value.denominator > 1;
    if (node.kind === 'binary') return containsFraction(node.left) || containsFraction(node.right);
    if (node.kind === 'group') return containsFraction(node.expression);
    return false;
}

function crossSum(a: AlgebraicScalar, b: AlgebraicScalar, result: AlgebraicScalar, sign: 1n | -1n): void {
    expect(BigInt(result.numerator) * BigInt(a.denominator) * BigInt(b.denominator))
        .toBe((BigInt(a.numerator) * BigInt(b.denominator) + sign * BigInt(b.numerator) * BigInt(a.denominator)) * BigInt(result.denominator));
}

it('proves every rational distribution frame in both directions with literal fractional coefficients', () => {
    for (const frame of distributionFrames) {
        for (const expands of [true, false]) {
            const data = buildRationalDistribution(frame, expands);
            expect(isAlgebraExpressionEquivalenceProblem(data)).toBe(true);
            expect(data.expressions.every(({root}) => containsFraction(root))).toBe(true);
            expect(data.scoreContext).toBeUndefined();
            const [step] = data.validIdentity.steps;
            expect(step.kind).toBe('distribution');
            if (step.kind !== 'distribution') throw new Error('Expected distribution evidence.');
            expect(step.direction).toBe(expands ? 'factored-to-expanded' : 'expanded-to-factored');
            const [factor, first, second] = frame;
            expect(step.scalar).toEqual(factor);
            expect(step.coefficientProducts.map(row => row.operands)).toEqual([[factor, first], [factor, second]]);
            for (const {operands: [a, b], result} of step.coefficientProducts) {
                expect(result.numerator).toBeGreaterThan(0);
                expect(result.denominator).toBeGreaterThan(result.numerator);
                expect(BigInt(a.numerator) * BigInt(b.numerator) * BigInt(result.denominator))
                    .toBe(BigInt(a.denominator) * BigInt(b.denominator) * BigInt(result.numerator));
            }
        }
    }
});

it('proves all grouped combinations preserve both subtraction signs and collect coefficients before evaluating constants', () => {
    for (const operation of ['addition', 'subtraction'] as const) {
        const sign = operation === 'subtraction' ? -1n : 1n;
        for (const frame of collectionFrames) {
            const [a, c, b, d] = frame;
            const data = buildGroupedCollection(operation, frame);
            expect(isAlgebraExpressionEquivalenceProblem(data)).toBe(true);
            expect(data.scoreContext).toBeUndefined();
            const {expressions, validIdentity} = data;
            expect(expressions.every(({root}) => containsFraction(root))).toBe(true);
            const [original, separated, collected] = expressions;
            expect(original.root).toMatchObject({operation, left: {kind: 'group'}, right: {kind: 'group'}});
            expect(separated.root).toMatchObject({operation: 'addition', left: {operation}, right: {kind: 'group', expression: {operation}}});
            const [normalize, collect, arithmetic] = validIdentity.steps;
            expect(normalize.kind).toBe('coefficient-normalization');
            if (collect?.kind !== 'collection' || arithmetic?.kind !== 'constant-arithmetic') throw new Error('Expected the complete rewrite sequence.');
            if (!collected || separated.root.kind !== 'binary' || collected.root.kind !== 'binary') throw new Error('Expected separated and collected terms.');
            expect(collected.root.right).toEqual(separated.root.right);
            expect(collect.terms.map(term => term.signedCoefficient)).toEqual([a, {numerator: Number(sign) * c.numerator, denominator: c.denominator}]);
            expect(arithmetic.arithmetic).toMatchObject({operation, operands: [b, d]});
            crossSum(a, c, collect.collectedCoefficient, sign);
            crossSum(b, d, arithmetic.arithmetic.result, sign);
            expect(validIdentity.universalProof.commonNormalForm).toEqual({constant: arithmetic.arithmetic.result,
                coefficients: [{symbolId: 'x', coefficient: collect.collectedCoefficient}]});
        }
    }
});
