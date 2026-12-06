import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {ChanceEventOrderGenerator} from './generator.ts';

it('resolves its exact mathematical bundle', () => {
    const labels = [Area.ProbabilityModel, Area.NumericOrder];
    const sample = generateWithLabels(new ChanceEventOrderGenerator(), labels);
    expect(sample?.data.profile).toBe('order-likelihood');
    expect(new Set(sample?.labels)).toEqual(new Set(labels));
});
