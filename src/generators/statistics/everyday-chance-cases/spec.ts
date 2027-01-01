import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {chanceProfileSchema} from '../chance-profile-schema.ts';

const profiles = [
    [[Area.RandomExperiment, Area.SampleSpace], 'experiment'],
    [[], 'report']
] as const;
export const spec: GeneratorSpec = {
    generatorId: 'everyday-chance-cases',
    generalLabels: [Area.ProbabilityEvent],
    compatibility: [{
        id: 'preserve-the-requested-chance-case-role',
        dependencies: [
            {scope: 'target', label: Scope.ProbabilityRepresentation},
            {scope: 'target', label: Area.RandomExperiment},
            {scope: 'target', label: Area.SampleSpace},
            {scope: 'generator', label: Area.RandomExperiment}
        ],
        predicate: labels => labels.exact('generator', Area.RandomExperiment)
            ? labels.exact('target', Area.RandomExperiment) && labels.exact('target', Area.SampleSpace)
            : labels.exact('target', Scope.ProbabilityRepresentation)
    }]
};
export const EverydayChanceCasesGeneratorSchema = chanceProfileSchema(profiles);
export type EverydayChanceCasesGeneratorConfig = ConfigFromSchema<typeof EverydayChanceCasesGeneratorSchema>;
