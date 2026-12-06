import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {ChanceProcessGenerator} from './generator.ts';

it('resolves the shared mathematical bundle for assigned spinner models and frequency evidence', () => {
    const labels = [Area.ProbabilityModel, Area.RelativeFrequency];
    const sample = generateWithLabels(new ChanceProcessGenerator(), labels);
    expect(sample?.data.profile).toBe('model-and-frequencies');
    expect(new Set(sample?.labels)).toEqual(new Set(labels));
});
