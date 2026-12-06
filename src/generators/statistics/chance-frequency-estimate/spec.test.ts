import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {ChanceFrequencyEstimateGenerator} from './generator.ts';

it.each([
    ['estimate-observed', [Area.RandomExperiment, Area.RelativeFrequency, Area.ParameterEstimation]],
    ['estimate-simulated', [Area.RandomExperiment, Area.RelativeFrequency, Area.SamplingSimulation, Area.MonteCarloEstimation]]
] as const)('resolves %s from the actual source-evidence labels', (profile, labels) => {
    setSeed(26);
    const sample = generateWithLabels(new ChanceFrequencyEstimateGenerator(), [...labels]);
    expect(sample?.data.profile).toBe(profile);
    expect(new Set(sample?.labels)).toEqual(new Set(labels));
});
