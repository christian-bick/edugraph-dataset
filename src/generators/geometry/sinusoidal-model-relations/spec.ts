import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [[[Area.Sine], 'sine'], [[Area.Cosine], 'cosine'],
    [[Area.Sine, Area.AlgebraicModeling], 'sine'], [[Area.Cosine, Area.AlgebraicModeling], 'cosine']] as const;
const labels = profiles.map(([variant]) => variant);
const claims = [Area.AlgebraicModeling, Area.Sine, Area.Cosine];

export const spec: GeneratorSpec = {
    generatorId: 'sinusoidal-model-relations',
    generalLabels: [Area.OscillationParameters, Area.FunctionPeriodicity],
    compatibility: [{
        id: 'preserve-sinusoid-family-and-model',
        dependencies: claims.flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => claims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const SinusoidalModelRelationsGeneratorSchema = {
    family: [[...new Set(labels.flat())], selectExactLabelSetMap(profiles), labels]
} as const;
export type SinusoidalModelRelationsGeneratorConfig = ConfigFromSchema<typeof SinusoidalModelRelationsGeneratorSchema>;
