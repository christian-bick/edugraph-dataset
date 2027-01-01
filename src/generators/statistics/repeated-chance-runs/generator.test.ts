import {expect, it, vi} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import * as entropy from '../../../lib/random.ts';
import {isRepeatedChanceRunsProblem} from '../../../types/problem-guards/repeated-chance-runs.ts';
import {RepeatedChanceRunsGenerator} from './generator.ts';

const generator = new RepeatedChanceRunsGenerator();

it.each(['simulation', 'observation'] as const)('draws exact reproducible %s under its mathematical profile', source => {
    const experiments = new Set<string>();
    for (let seed = 0; seed < 80; seed++) {
        entropy.setSeed(seed);
        const first = generator.generate({source});
        entropy.setSeed(seed);
        expect(generator.generate({source})).toEqual(first);
        expect(isRepeatedChanceRunsProblem(first.data)).toBe(true);
        expect(first.data.source).toBe(source);
        experiments.add(first.data.experiment);
        if (first.data.source === 'simulation') {
            expect(new Set(first.data.runs.map(run => run.trials)).size).toBe(3);
            expect(first.data.runs[0].discarded).toBeGreaterThan(0);
        } else {
            const [small, large] = first.data.batches;
            expect(small[0].trials).toBeLessThan(large[0].trials);
            expect(first.data.model.equiprobableOutcomes).toBe(10);
            expect(first.data.model.eventOutcomes).toBeLessThan(10);
            expect(new Set(small.map(run => run.trials)).size).toBe(1);
            expect(new Set(large.map(run => run.trials)).size).toBe(1);
        }
    }
    expect(experiments.size).toBe(source === 'simulation' ? 3 : 2);
});

it('rejects missing profiles and stops after repeatedly drawing equal rates', () => {
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({source: 'model' as 'simulation'})).toThrow(GeneratorValidationError);
    const mock = vi.spyOn(entropy, 'random').mockReturnValue(0);
    try {
        expect(() => generator.generate({source: 'simulation'})).toThrow('more than one observed rate');
    } finally {
        mock.mockRestore();
    }
});

it('rejects swapped evidence, malformed counts and an out-of-range benchmark', () => {
    entropy.setSeed(41);
    const simulated = generator.generate({source: 'simulation'}).data;
    const observed = generator.generate({source: 'observation'}).data;
    if (simulated.source !== 'simulation' || observed.source !== 'observation') throw new Error('Expected both distinct source profiles.');
    for (const data of [
        null, {kind: 'unknown'}, {...simulated, source: 'observation'}, {...simulated, benchmark: {numerator: 2, denominator: 2}},
        {...simulated, runs: [{trials: 1, hits: 2, discarded: 0}, ...simulated.runs.slice(1)]},
        {...simulated, runs: [{trials: 5, hits: 2, discarded: -1}, ...simulated.runs.slice(1)]},
        {...simulated, runs: [simulated.runs[0], simulated.runs[0], simulated.runs[0]]},
        {...observed, batches: [observed.batches[1], observed.batches[0]]}
    ]) expect(isRepeatedChanceRunsProblem(data)).toBe(false);
});
