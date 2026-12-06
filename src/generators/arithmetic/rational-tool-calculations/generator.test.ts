import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isRationalProblemCalculationProblem} from '../../../types/problem-guards/rational-problem-calculation.ts';
import {RationalToolCalculationsGenerator} from './generator.ts';

it('replays exact two- and three-change calculations and rejects missing arity', () => {
    const generator = new RationalToolCalculationsGenerator();
    expect(() => generator.generate({})).toThrow('"arity" is missing');
    for (const [arity, count] of [['three', 2], ['four', 3]] as const) {
        setSeed(21);
        const first = generator.generate({arity}).data;
        expect(first.displacements).toHaveLength(count);
        expect(isRationalProblemCalculationProblem(first)).toBe(true);
        setSeed(21);
        expect(generator.generate({arity}).data).toEqual(first);
    }
});
