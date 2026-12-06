import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {UniformChanceModelGenerator} from './generator.ts';

it('resolves its exact mathematical bundle', () => {
    const labels = [Area.DiscreteUniformDistribution, Area.SampleSpace];
    const sample = generateWithLabels(new UniformChanceModelGenerator(), labels);
    expect(sample?.data.profile).toBe('construct-uniform-model');
    expect(new Set(sample?.labels)).toEqual(new Set(labels));
});
