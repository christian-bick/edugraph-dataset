import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.RectangularPrism], 'boundary'],
    [[Area.Cube], 'filled']
] as const;
const choices = profiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'solid-model-parts',
    generalLabels: [Area.ShapeSynthesis, Scope.ThreeDimensional]
};

export const SolidModelPartsGeneratorSchema = {
    parts: [[...new Set(choices.flat())], selectExactLabelSetMap(profiles), choices]
} as const;
export type SolidModelPartsGeneratorConfig = ConfigFromSchema<typeof SolidModelPartsGeneratorSchema>;
