import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const inferenceLabels = [Area.SampleStatistic, Area.PopulationParameter] as const;
const profiles = [
    [[], 'estimate'],
    [inferenceLabels, 'inference']
] as const;
export const SampleParameterEstimatesGeneratorSchema = {
    evidence: [inferenceLabels, selectExactLabelSetMap(profiles), profiles.map(([set]) => set)]
} as const;
export type SampleParameterEstimatesGeneratorConfig = ConfigFromSchema<typeof SampleParameterEstimatesGeneratorSchema>;

export const spec: GeneratorSpec = {
    generatorId: 'sample-parameter-estimates',
    generalLabels: [Area.ParameterEstimation, Area.SimpleRandomSampling],
    compatibility: [
        {
            id: 'explain-the-statistic-and-parameter',
            dependencies: inferenceLabels.flatMap(label => [
                {scope: 'target' as const, label},
                {scope: 'generator' as const, label}
            ]),
            predicate: labels =>
                inferenceLabels.every(label => labels.exact('target', label) === labels.exact('generator', label))
        }
    ]
};
