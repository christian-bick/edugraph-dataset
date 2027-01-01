import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {FiniteRandomVariableGenerator} from './generator.ts';
import {FiniteRandomVariableGeneratorSchema} from './spec.ts';

it('derives probability-weighted squared differences and leaves prior seeded payloads unchanged', () => {
    const resolve = FiniteRandomVariableGeneratorSchema.evidence[1];
    expect(resolve([Area.DiscreteProbabilityDistribution, Area.RandomVariableStandardDeviation])).toBe('given-spread');
    const generator = new FiniteRandomVariableGenerator();
    for (let seed = 0; seed < 80; seed += 1) {
        setSeed(seed);
        const {data: {spread, ...rest}} = generator.generate({evidence: 'given-spread'});
        setSeed(seed);
        expect(rest).toEqual(generator.generate({evidence: 'given'}).data);
        const derived = spread!;
        const center = derived.expectation.numerator / derived.expectation.denominator;
        const variance = rest.distribution.reduce((sum, {count, value}) => sum + (value - center) ** 2 * count / rest.total, 0);
        expect(derived.variance.numerator / derived.variance.denominator).toBeCloseTo(variance, 12);
    }
});
