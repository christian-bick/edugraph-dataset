import {describe, expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import type {ArithmeticOperation, NumericalExpressionNode} from '../../../types/problems.ts';
import {ArithmeticMethodPairsGenerator} from './generator.ts';

const generator = new ArithmeticMethodPairsGenerator();

const checkResult = {
    addition: (left: number, right: number) => left + right,
    subtraction: (left: number, right: number) => left - right,
    multiplication: (left: number, right: number) => left * right,
    division: (left: number, right: number) => left / right
} satisfies Record<ArithmeticOperation, (left: number, right: number) => number>;

function exactValues(node: NumericalExpressionNode): number[] {
    expect(Number.isSafeInteger(node.value) && node.value > 0).toBe(true);
    if (node.kind === 'number') return [node.value];
    if (node.kind === 'group') {
        expect(node.value).toBe(node.expression.value);
        return exactValues(node.expression);
    }
    expect(node.value).toBe(checkResult[node.operation](node.left.value, node.right.value));
    return [node.value, ...exactValues(node.left), ...exactValues(node.right)];
}

function calculationCount(node: NumericalExpressionNode): number {
    if (node.kind === 'number') return 0;
    if (node.kind === 'group') return calculationCount(node.expression);
    return 1 + calculationCount(node.left) + calculationCount(node.right);
}

describe('ArithmeticMethodPairsGenerator', () => {
    it.each([
        ['addition', 120, 'place-value-sums', 'round-and-compensate', 2],
        ['subtraction', 100, 'place-value-differences', 'round-and-compensate', 2],
        ['multiplication', 1_000, 'partial-products', 'round-and-compensate', 2],
        ['division', 1_000, 'partial-quotients', 'successive-division', 3]
    ] as const)('generates two exact worked %s methods in the canonical range', (profile, maximum, firstKind, secondKind, leftDigits) => {
        const distinct = new Set<string>();
        for (let seed = 0; seed < 24; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile});
            const [left, right] = data.operands;
            expect(data.operation).toBe(profile);
            expect(String(left)).toHaveLength(leftDigits);
            expect(String(right)).toHaveLength(2);
            expect(data.result).toBe(checkResult[profile](left, right));
            expect(data.methods.map(method => method.kind)).toEqual([firstKind, secondKind]);
            expect(data.methods.map(method => method.expression.value)).toEqual([data.result, data.result]);
            expect(data.methods.map(method => calculationCount(method.expression))).toEqual([3, 2]);
            const quantities = [...data.operands, data.result, ...data.methods.flatMap(method => [
                ...method.rewrites.flatMap(exactValues), ...exactValues(method.expression)
            ])];
            expect(hasCanonicalRangeWitness(quantities, createCanonicalNumericRange(maximum))).toBe(true);
            distinct.add(data.operands.join(','));
        }
        expect(distinct.size).toBeGreaterThan(5);
    });

    it('replays the same arithmetic witnesses for the same seed', () => {
        setSeed(813);
        const first = generator.generate({profile: 'division'});
        setSeed(813);
        expect(generator.generate({profile: 'division'})).toEqual(first);
    });

    it('rejects missing and unsupported operation profiles', () => {
        expect(() => generator.generate({})).toThrow(GeneratorValidationError);
        expect(() => generator.generate({profile: 'unsupported'} as never)).toThrow('Expected one reviewed arithmetic profile');
    });
});
