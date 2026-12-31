import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'plane-grid-motions',
    generalLabels: [Scope.TwoDimensional]
};

const motions = [[Area.Reflection, 'reflection'], [Area.Rotation, 'rotation'], [Area.Translation, 'translation']] as const;
export const PlaneGridMotionsGeneratorSchema = {
    motion: [motions.map(([area]) => area), selectExactLabelMap(motions), motions.map(([area]) => [area])]
} as const;

export type PlaneGridMotionsGeneratorConfig = ConfigFromSchema<typeof PlaneGridMotionsGeneratorSchema>;
