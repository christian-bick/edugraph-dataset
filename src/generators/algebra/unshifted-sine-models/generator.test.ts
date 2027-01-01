import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {UnshiftedSineModelsGenerator} from './generator.ts';

it('draws varied positive periods and amplitudes with later points in the indicated cycles', () => {
    const generator = new UnshiftedSineModelsGenerator();
    const periods = new Set<number>();
    const phases = new Set<string>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = generator.generate();
        expect(data.amplitude).toBeGreaterThan(0);
        expect(data.period).toBeGreaterThan(0);
        periods.add(data.period);
        phases.add(data.phase);
    }
    expect(periods.size).toBe(8);
    expect(phases).toEqual(new Set(['early-descent', 'returning']));
});
