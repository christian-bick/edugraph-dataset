import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isRationalPartialCalculationProblem} from '../../../types/problem-guards/rational-partial-calculation.ts';
import type {ArithmeticOperation} from '../../../types/problems.ts';
import {RationalPartialCalculationsGenerator} from './generator.ts';

const operations: readonly ArithmeticOperation[] = ['addition', 'subtraction', 'multiplication', 'division'];
const generator = new RationalPartialCalculationsGenerator();

describe('rational partial calculations', () => {
    it.each(operations)('generates varied and exact %s traces', operation => {
        const fixedSigns = new Set<number>();
        const partSigns = new Set<number>();
        const denominators = new Set<number>();
        const variantSignatures = new Set<string>();
        for (let seed = 0; seed < 100; seed++) {
            setSeed(seed);
            const {data} = generator.generate({operation});
            expect(isRationalPartialCalculationProblem(data)).toBe(true);
            expect(data.operation).toBe(operation);
            expect(data.parts[0].denominator).toBe(1);
            expect(data.parts[1].denominator).toBeGreaterThan(1);
            expect(Math.sign(data.parts[0].numerator)).toBe(Math.sign(data.parts[1].numerator));
            const fixed = data.operands[operation === 'division' ? 1 : 0];
            expect(fixed.denominator).toBeGreaterThan(1);
            expect(data.operands.some(operand => operand.numerator < 0)).toBe(true);
            const stages = 'intermediate' in data ? [data.intermediate] : data.partialResults;
            for (const {numerator, denominator} of [...data.operands, ...data.parts, ...stages, data.result]) {
                expect(numerator).not.toBe(0);
                expect(Math.abs(numerator)).toBeLessThanOrEqual(5 * denominator);
            }
            fixedSigns.add(Math.sign(fixed.numerator));
            partSigns.add(Math.sign(data.parts[0].numerator));
            denominators.add(data.parts[1].denominator);
            variantSignatures.add(JSON.stringify(data));
        }
        expect(fixedSigns).toEqual(new Set([-1, 1]));
        expect(partSigns).toEqual(new Set([-1, 1]));
        expect(denominators).toEqual(new Set([2, 3, 4, 5, 6]));
        expect(variantSignatures.size).toBeGreaterThan(30);
    });

    it('replays a seed exactly', () => {
        setSeed(124);
        const first = generator.generate({operation: 'division'});
        setSeed(124);
        expect(generator.generate({operation: 'division'})).toEqual(first);
    });

    it('validates missing and unsupported operation configurations', () => {
        expect(() => generator.generate({operation: undefined})).toThrow('operation');
        expect(() => generator.generate({operation: 'average'} as never)).toThrow('four binary operations');
    });
});
