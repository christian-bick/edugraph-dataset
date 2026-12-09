import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
const profiles = [
    [[], 'computed'],
    [[Area.SamplingSimulation], 'simulated']
] as const;
export const spec: GeneratorSpec = {
    generatorId: 'model-reference-outcomes',
    generalLabels: [Area.ProbabilityModel, Area.SamplingDistribution],
    compatibility: [
        {
            id: 'simulation-model-evidence',
            dependencies: [
                {scope: 'target', label: Scope.SimulationEvidence},
                {scope: 'generator', label: Area.SamplingSimulation}
            ],
            predicate: labels =>
                labels.exact('target', Scope.SimulationEvidence) === labels.exact('generator', Area.SamplingSimulation)
        }
    ]
};
export const ModelReferenceOutcomesGeneratorSchema = {
    reference: [[Area.SamplingSimulation], selectExactLabelSetMap(profiles), profiles.map(([set]) => set)]
} as const;
export type ModelReferenceOutcomesGeneratorConfig = ConfigFromSchema<typeof ModelReferenceOutcomesGeneratorSchema>;
