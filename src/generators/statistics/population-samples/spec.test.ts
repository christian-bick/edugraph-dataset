import {Area} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {extractSchemaLabels, generateWithLabels} from '../../../lib/utils.ts';
import {PopulationSamplesGenerator} from './generator.ts';
import {PopulationSamplesGeneratorSchema, spec} from './spec.ts';

const profiles = [
    [[Area.StatisticalSample, Area.StatisticalPopulation], 'explain'],
    [[Area.SamplingDesign, Area.SamplingBias, Area.StatisticalPopulation], 'compare'],
    [[Area.StatisticalPopulation, Area.SimpleRandomSampling], 'random'],
    [[Area.ParameterEstimation, Area.SimpleRandomSampling], 'infer'],
    [[Area.SampleStatistic, Area.StatisticalVariability, Area.SimpleRandomSampling], 'repeated-roster'],
    [[Area.SampleStatistic, Area.StatisticalVariability, Area.SamplingSimulation], 'repeated-model']
] as const;

describe('population sampling label ownership', () => {
    it('uses only the Areas in the six exact alternatives', () => {
        expect(spec.generalLabels).toEqual([]);
        expect(new Set(extractSchemaLabels(PopulationSamplesGeneratorSchema))).toEqual(new Set(profiles.flatMap(([labels]) => labels)));
        expect(PopulationSamplesGeneratorSchema.profile[2]).toEqual(profiles.map(([labels]) => labels));
    });

    it.each(profiles)('selects %j as %s without incidental Areas', (labels, profile) => {
        const problem = generateWithLabels(new PopulationSamplesGenerator(), [...labels]);
        expect(problem?.data.profile).toBe(profile);
        expect(problem?.labels).toEqual(labels);
    });
});
