import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
const profiles = [
    [[Area.Difference, Area.ArithmeticMean], 'mean'],
    [[Area.Difference, Area.RelativeFrequency], 'proportion'],
    [[Area.RandomizationTest], 'randomization']
] as const;
export const spec: GeneratorSpec = {
    generatorId: 'randomized-treatment-outcomes',
    generalLabels: [Area.RandomizedExperiment]
};
export const RandomizedTreatmentOutcomesGeneratorSchema = {
    profile: [
        [...new Set(profiles.flatMap<string>(([set]) => set))],
        selectExactLabelSetMap(profiles),
        profiles.map(([set]) => set)
    ]
} as const;
export type RandomizedTreatmentOutcomesGeneratorConfig = ConfigFromSchema<typeof RandomizedTreatmentOutcomesGeneratorSchema>;
