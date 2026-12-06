import {expect, it} from 'vitest';
import {isAlgebraicInequalityProblem} from '../../../types/problem-guards/algebra-statement.ts';
import {isTwoStepInequalityProblem} from '../../../types/problem-guards/algebra-two-step-inequality.ts';
import type {AlgebraicScalar} from '../../../types/problems.ts';
import {buildTwoStepInequalityProblem, inequalityFrames} from './two-step.ts';

const numeric = (value: AlgebraicScalar): number => value.numerator / value.denominator;

it('proves both strict signs, both coefficient signs, and exact solution domains throughout the finite frame pool', () => {
    const coverage = new Set<string>();
    for (const original of ['less', 'greater'] as const) {
        for (const frame of inequalityFrames) {
            const data = buildTwoStepInequalityProblem(original, frame);
            expect(isAlgebraicInequalityProblem(data)).toBe(true);
            if (!isTwoStepInequalityProblem(data)) throw new Error('An exact two-step inequality lost its witness.');
            const {coefficient, offset, threshold, afterOffset, reversesOperator, story} = data.twoStep;
            const negative = frame.coefficient.numerator < 0;
            const direction = negative ? (original === 'less' ? 'greater' : 'less') : original;
            expect(reversesOperator).toBe(negative);
            expect(data.bound.direction).toBe(direction);
            expect(data.twoStep.original.operator).toBe(original);
            expect(afterOffset.operator).toBe(original);
            if (afterOffset.right.kind !== 'number') throw new Error('Expected exact offset evidence.');
            const p = numeric(coefficient.value), q = numeric(offset.value), r = numeric(threshold.value), b = numeric(data.bound.value);
            // All fixtures are dyadic or integral, so these independent checks
            // also verify the boundary without floating-point tolerance.
            expect(r - q).toBe(numeric(afterOffset.right.value));
            expect(BigInt(afterOffset.right.value.numerator) * BigInt(coefficient.value.denominator) * BigInt(data.bound.value.denominator))
                .toBe(BigInt(afterOffset.right.value.denominator) * BigInt(coefficient.value.numerator) * BigInt(data.bound.value.numerator));
            expect(p * b + q).toBe(r);
            expect(data.solutionLine.boundary.value).toEqual(data.bound.value);
            if (story.kind === 'relative-elevation') {
                expect(data.ambientSolution).toMatchObject({kind: 'ray', boundary: data.bound.value, direction, boundaryIncluded: false});
            } else {
                const expected = [0, 1, 2, 3, 4].filter(x => original === 'less' ? p * x + q < r : p * x + q > r);
                const solution = data.ambientSolution;
                expect(solution.kind).toBe(expected.length === 1 ? 'singleton' : 'finite');
                if (solution.kind !== 'finite' && solution.kind !== 'singleton') throw new Error('Expected finite whole-voucher outputs.');
                expect((solution.kind === 'singleton' ? [solution.value] : solution.values).map(numeric)).toEqual(expected);
                expect(data.solutionCardinality).toEqual({kind: 'finite', count: expected.length});
                expect(expected).not.toContain(b);
                expect(data.solutionLine.auxiliaryLocations.every(location => location.value.denominator === 1)).toBe(true);
            }
            coverage.add(`${story.kind}:${original}:${negative}`);
        }
    }
    expect(coverage.size).toBe(8);
});

it('rejects equalities, weakened strictness, accidental sign flips, unrelated coefficients, and swapped stories', () => {
    const first = inequalityFrames.find(frame => frame.coefficient.numerator < 0 && frame.story === 'relative-elevation')!;
    const data = buildTwoStepInequalityProblem('less', first);
    expect(isTwoStepInequalityProblem(data)).toBe(true);
    const evidence = data.twoStep!;
    expect(isTwoStepInequalityProblem({...data, twoStep: {...evidence, original: {...evidence.original, operator: 'equal'}}})).toBe(false);
    expect(isTwoStepInequalityProblem({...data, twoStep: {...evidence, original: {...evidence.original, operator: 'less-or-equal'}}})).toBe(false);
    expect(isTwoStepInequalityProblem({...data, twoStep: {...evidence, reversesOperator: false}})).toBe(false);
    expect(isTwoStepInequalityProblem({...data, twoStep: {...evidence, afterOffset: {...evidence.afterOffset, operator: 'greater'}}})).toBe(false);
    expect(isTwoStepInequalityProblem({...data, twoStep: {...evidence, coefficient: evidence.offset}})).toBe(false);
    expect(isTwoStepInequalityProblem({...data, twoStep: {...evidence, story: {kind: 'voucher-balance'}}})).toBe(false);
});
