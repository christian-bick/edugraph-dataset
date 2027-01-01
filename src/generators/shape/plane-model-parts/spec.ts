import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'plane-model-parts',
    generalLabels: [Area.ShapeSynthesis, Scope.TwoDimensional]
};

export const PlaneModelPartsGeneratorSchema = {} as const;
export type PlaneModelPartsGeneratorConfig = ConfigFromSchema<typeof PlaneModelPartsGeneratorSchema>;
