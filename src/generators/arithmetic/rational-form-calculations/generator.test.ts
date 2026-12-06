import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isRationalProblemCalculationProblem} from '../../../types/problem-guards/rational-problem-calculation.ts';
import {RationalFormCalculationsGenerator} from './generator.ts';

it('replays each exact conversion and rejects missing configuration', () => {
    const generator = new RationalFormCalculationsGenerator();
    expect(() => generator.generate({})).toThrow('"form" is missing');
    for (const form of ['decimal', 'percentage'] as const) {
        setSeed(12);
        const first = generator.generate({form}).data;
        expect(first.conversion.kind).toBe(form);
        expect(isRationalProblemCalculationProblem(first)).toBe(true);
        setSeed(12);
        expect(generator.generate({form}).data).toEqual(first);
    }
});
