import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {UniformChanceEventGenerator} from './generator.ts';

it('resolves its exact mathematical bundle', () => {
    const labels = [Area.DiscreteUniformDistribution, Area.ClassicalProbability];
    const sample = generateWithLabels(new UniformChanceEventGenerator(), labels);
    expect(sample?.data.profile).toBe('uniform-event-probability');
    expect(new Set(sample?.labels)).toEqual(new Set(labels));
});
