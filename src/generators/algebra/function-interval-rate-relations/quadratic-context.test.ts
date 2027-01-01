import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {FunctionIntervalRateRelationsGenerator} from './generator.ts';

it('draws a measured quadratic rule and two unequal rates over consecutive equal intervals', () => {
    const generator = new FunctionIntervalRateRelationsGenerator();
    for (let seed = 0; seed < 30; seed += 1) {
        setSeed(seed);
        const {data} = generator.generate({estimated: false, quadratic: true});
        const midpoint = (data.firstInput + data.lastInput) / 2;
        const step = midpoint - data.firstInput;
        const [first, middle, last] = [data.firstInput, midpoint, data.lastInput].map(input => data.table[input]!.y);
        expect(data.linearSlope).toBeNull();
        expect(data.context).toBe('heated-surface');
        expect(data.factor).toBeGreaterThan(0);
        const firstRate = (middle! - first!) / step;
        const secondRate = (last! - middle!) / step;
        expect(secondRate - firstRate).toBe(2 * data.factor * step);
        expect(data.rate).toBe((firstRate + secondRate) / 2);
    }
});
