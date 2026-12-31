import {Area} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const motions = [[Area.Translation, 'translation'], [Area.Rotation, 'rotation'], [Area.Reflection, 'reflection']] as const;

export const spec: GeneratorSpec = {
    generatorId: 'motif-transformations',
    generalLabels: [Area.PatternRecognition]
};

export const MotifTransformationsGeneratorSchema = {
    motion: [motions.map(([label]) => label), selectExactLabelMap(motions), motions.map(([label]) => [label])]
} as const;

export type MotifTransformationsGeneratorConfig = ConfigFromSchema<typeof MotifTransformationsGeneratorSchema>;
