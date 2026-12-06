import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {ChanceLikelihoodGenerator} from './generator.ts';

it('resolves its exact mathematical bundle', () => {
    const labels = [Area.ProbabilityModel];
    const sample = generateWithLabels(new ChanceLikelihoodGenerator(), labels);
    expect(sample?.data.profile).toBe('interpret-likelihood');
    expect(new Set(sample?.labels)).toEqual(new Set(labels));
});
