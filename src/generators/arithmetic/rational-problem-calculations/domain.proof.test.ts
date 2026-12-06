import {expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {isRationalProblemCalculationProblem} from '../../../types/problem-guards/rational-problem-calculation.ts';
import type {ExactNumericCalculation, ExactNumericLiteral, ExactNumericValue, ExactNumericalExpressionNode as Node} from '../../../types/problems.ts';
import {binaryFrames, buildBinary, buildCalculatorTool, buildEstimate, buildForm, buildTool, calculatorFrames,
    estimateFrames, formFrames, metricContexts, toolFrames} from '../rational-calculation-domain.ts';
import type {BinaryProfile} from './spec.ts';

const magnitude = (value: ExactNumericValue): number => value.numerator / value.denominator;
const numericValues = (calculation: ExactNumericCalculation): number[] => calculation.nodeValues.map(({value}) => magnitude(value));

function literals(node: Node): ExactNumericLiteral[] {
    if (node.kind === 'number') return [node];
    if (node.kind === 'group') return literals(node.expression);
    if (node.kind === 'binary') return [...literals(node.left), ...literals(node.right)];
    throw new Error('All assessed expressions contain only binary operations and literal numbers.');
}

function checkRange(values: number[], maximum: number, signed: boolean, zero: boolean): void {
    expect(hasCanonicalRangeWitness(values, createCanonicalNumericRange(maximum))).toBe(true);
    expect(values.some(value => value < 0)).toBe(signed);
    expect(values.includes(0)).toBe(zero);
}

it('proves every binary input and context, with an exact written reciprocal for each division', () => {
    for (const profile of Object.keys(binaryFrames) as BinaryProfile[]) {
        for (const frame of binaryFrames[profile]) {
            for (const context of metricContexts) {
                const data = buildBinary(profile, frame, context);
                expect(isRationalProblemCalculationProblem(data)).toBe(true);
                expect(literals(data.calculation.expression)).toEqual(data.operands);
                expect(data.operands[0].value.numerator).toBeLessThan(0);
                expect(data.operands[1].value.numerator).toBeGreaterThan(0);
                expect(data.context.kind).toBe(context);
                expect(data.layout).toBe(profile.includes('-over-') ? 'stacked-fraction' : 'infix');
                const values = numericValues(data.calculation);
                if (data.operation === 'division') {
                    const {numerator, denominator} = data.operands[1].value;
                    expect(data.reciprocal.value).toEqual({numerator: denominator, denominator: numerator});
                    if (data.layout === 'stacked-fraction') {
                        expect(data.operands.map(operand => operand.notation.kind)).toEqual([
                            profile.startsWith('fraction-') ? 'fraction' : 'integer',
                            profile.endsWith('-fraction') ? 'fraction' : 'integer'
                        ]);
                    } else {
                        expect(data.operands.every(operand => operand.notation.kind !== 'fraction')).toBe(true);
                    }
                    values.push(magnitude(data.reciprocal.value));
                }
                checkRange(values, 5, true, false);
            }
        }
    }
});

it('proves every form choice preserves the same factor and uses it in a genuine second operation', () => {
    for (const kind of ['decimal', 'percentage'] as const) {
        for (const frame of formFrames[kind]) {
            const data = buildForm(kind, frame);
            expect(isRationalProblemCalculationProblem(data)).toBe(true);
            expect(literals(data.calculation.expression)).toEqual([data.factor, data.reference, data.adjustment]);
            const original = data.conversion.original;
            expect(original.notation.kind).toBe(kind === 'decimal' ? 'fraction' : 'integer');
            expect(data.factor.notation.kind).toBe(kind === 'decimal' ? 'decimal' : 'fraction');
            if (kind === 'decimal') {
                expect(data.reference.value.denominator).toBe(1);
                expect(data.reference.value.numerator % 10).toBe(0);
                expect(data.reference.value.numerator % original.value.denominator).not.toBe(0);
            }
            const values = [original, data.reference, data.adjustment].map(({value}) => magnitude(value));
            checkRange(values, 100, false, false);
            checkRange([...values, ...numericValues(data.calculation)], 100, false, false);
        }
    }
});

it('proves each calculator frame has three millimeter-scale changes and preserves the exact running heights', () => {
    for (const frame of calculatorFrames) {
        const data = buildCalculatorTool(frame);
        expect(isRationalProblemCalculationProblem(data)).toBe(true);
        expect(data.positions.map(magnitude)).toEqual([0, frame[0] / 1000, (frame[0] + frame[1]) / 1000,
            (frame[0] + frame[1] + frame[2]) / 1000]);
        expect(literals(data.calculation.expression).map(({value}) => magnitude(value))).toEqual([0, ...frame.map(change => change / 1000)]);
        checkRange(numericValues(data.calculation), 5, true, true);
    }
});

it('proves the same two signed additions support exact decimal input and two jumps on one axis', () => {
    const plots = new Set<string>();
    const lastSigns = new Set<number>();
    for (const frame of toolFrames) {
        const data = buildTool(frame);
        expect(isRationalProblemCalculationProblem(data)).toBe(true);
        const inputs = literals(data.calculation.expression);
        expect(inputs.map(({notation}) => notation.kind)).toEqual(['decimal', 'decimal', 'decimal']);
        expect(data.axis.ticks.length).toBeLessThanOrEqual(11);
        expect(data.axis.ticks[data.axis.zeroIndex]).toEqual({numerator: 0, denominator: 1});
        const [start, middle, end] = data.positions;
        expect(start.tickIndex).toBeLessThan(data.axis.zeroIndex);
        expect(middle.tickIndex).toBeGreaterThan(start.tickIndex);
        expect(end.tickIndex).toBeLessThan(middle.tickIndex);
        expect(magnitude(data.axis.step)).toBe(1 / frame[0]);
        checkRange([...numericValues(data.calculation), ...data.axis.ticks.map(magnitude)], 5, true, true);
        plots.add(JSON.stringify([data.axis.step, start.value, middle.value, end.value]));
        lastSigns.add(end.sign);
    }
    expect(plots.size).toBe(toolFrames.length);
    expect(lastSigns).toEqual(new Set([-1, 0, 1]));
});

it('proves both tenths endpoints use compatible bounds for each operation and each proposal has its expected verdict', () => {
    for (const frame of estimateFrames) {
        const [first, second, third] = frame;
        for (const inBounds of [true, false]) {
            const data = buildEstimate(frame, inBounds);
            expect(isRationalProblemCalculationProblem(data)).toBe(true);
            const calculations = [data.calculation, data.lower, data.upper];
            for (const calculation of calculations) {
                expect(calculation.expression).toMatchObject({operation: 'subtraction',
                    left: {kind: 'group', expression: {operation: 'addition'}}});
            }
            const positions = (calculation: ExactNumericCalculation) => literals(calculation.expression).map(({value}) => magnitude(value));
            expect(positions(data.calculation)).toEqual([first / 100, second / 100, third / 100]);
            expect(positions(data.lower)).toEqual([Math.floor(first / 10) / 10, Math.floor(second / 10) / 10, Math.ceil(third / 10) / 10]);
            expect(positions(data.upper)).toEqual([Math.ceil(first / 10) / 10, Math.ceil(second / 10) / 10, Math.floor(third / 10) / 10]);
            const proposal = magnitude(data.proposed.value);
            expect(proposal >= magnitude(data.lower.finalValue) && proposal <= magnitude(data.upper.finalValue)).toBe(inBounds);
            expect(data.proposed.value).not.toEqual(data.calculation.finalValue);
            checkRange([...positions(data.calculation), proposal], 10, true, false);
            checkRange([...calculations.flatMap(numericValues), proposal], 10, true, false);
        }
    }
});
