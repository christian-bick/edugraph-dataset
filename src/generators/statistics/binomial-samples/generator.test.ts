import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {normalInterval95} from '../../../types/binomial-samples.ts';
import {isBinomialSampleProblem} from '../../../types/problem-guards/binomial-samples.ts';
import {BinomialSamplesGenerator} from './generator.ts';

const generator = new BinomialSamplesGenerator();

it.each([
    ['estimate', [Area.RelativeFrequency, Area.ParameterEstimation]],
    ['precision', [Area.ConfidenceInterval, Area.MarginOfError]]
] as const)('builds exact sample counts for the %s request', (relation, focus) => {
    const labels = [Area.BinomialDistribution, ...focus];
    const sample = generateWithLabels(generator, labels);
    expect(sample?.data.relation).toBe(relation);
    expect(new Set(sample?.labels)).toEqual(new Set(focus));
    expect(generator.spec.generalLabels).toContain(Area.BinomialDistribution);
    const contexts = new Set<string>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed * 7129);
        const first = generator.generate({relation});
        setSeed(seed * 7129);
        expect(generator.generate({relation})).toEqual(first);
        const {data} = first;
        expect(isBinomialSampleProblem(data)).toBe(true);
        contexts.add(data.context);
        if (data.relation === 'estimate') {
            expect(data.sample.hits).toBeGreaterThanOrEqual(0);
            expect(data.sample.hits).toBeLessThanOrEqual(data.sample.trials);
        } else {
            const [small, large] = data.samples;
            expect(small.hits * large.trials).toBe(large.hits * small.trials);
            expect(large.trials).toBeGreaterThan(small.trials);
            expect(large.interval[1] - large.interval[0]).toBeLessThan(small.interval[1] - small.interval[0]);
            for (const {trials, hits, interval: [lower, upper]} of data.samples) {
                const center = 1000 * hits / trials;
                expect(center - lower).toBe(upper - center);
                const n = BigInt(trials), x = BigInt(hits);
                const target = 4n * 1960n ** 2n * x * (n - x);
                const widthTwice = 2n * BigInt(upper - center);
                expect((widthTwice - 1n) ** 2n * n ** 3n).toBeLessThanOrEqual(target);
                expect((widthTwice + 1n) ** 2n * n ** 3n).toBeGreaterThan(target);
            }
        }
    }
    expect(contexts).toEqual(new Set(['inspection', 'germination', 'game']));
});

it('checks exact rounded endpoints and rejects incompatible requests and sample pairs', () => {
    expect(normalInterval95({trials: 40, hits: 20})).toEqual([345, 655]);
    expect(normalInterval95({trials: 80, hits: 40})).toEqual([390, 610]);
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({relation: 'unsupported' as 'estimate'})).toThrow(GeneratorValidationError);
    const bad = {kind: 'binomial-samples', context: 'game', relation: 'precision', confidence: 95,
        samples: [{trials: 40, hits: 20, interval: [340, 660]}, {trials: 80, hits: 40, interval: [390, 610]}]};
    expect(isBinomialSampleProblem(bad)).toBe(false);
});
