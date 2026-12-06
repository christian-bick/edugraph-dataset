import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isRationalProblemCalculationProblem} from '../../../types/problem-guards/rational-problem-calculation.ts';
import {RationalEstimateCalculationsGenerator} from './generator.ts';

it('replays the exact three-operand estimate and bounds', () => {
    const generator = new RationalEstimateCalculationsGenerator();
    setSeed(12);
    const first = generator.generate().data;
    expect(first.profile).toBe('estimate');
    expect(isRationalProblemCalculationProblem(first)).toBe(true);
    setSeed(12);
    expect(generator.generate().data).toEqual(first);
});
