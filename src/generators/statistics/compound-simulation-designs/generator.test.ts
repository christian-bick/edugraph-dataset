import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {getRandomState, setSeed} from '../../../lib/random.ts';
import {isCompoundChanceProblem} from '../../../types/problem-guards/compound-chance.ts';
import {CompoundSimulationDesignsGenerator} from './generator.ts';

const generator = new CompoundSimulationDesignsGenerator();

it.each(['design-open', 'design-fixed', 'design-stopped', 'design-card'] as const)('generates varied valid instances and replays the seeded %s profile', profile => {
    const distinct = new Set<string>();
    for (let seed = 0; seed < 32; seed++) {
        setSeed(seed);
        const sample = generator.generate({profile});
        const continuation = getRandomState();
        expect(isCompoundChanceProblem(sample.data)).toBe(true);
        distinct.add(JSON.stringify(sample.data));
        setSeed(seed);
        expect(generator.generate({profile})).toEqual(sample);
        expect(getRandomState()).toBe(continuation);
    }
    expect(distinct.size).toBeGreaterThan(3);
});

it('rejects an absent profile', () => {
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
});
