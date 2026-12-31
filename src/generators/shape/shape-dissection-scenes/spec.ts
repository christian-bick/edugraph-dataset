import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'shape-dissection-scenes',
    generalLabels: [Area.ShapeDecomposition, Scope.TwoDimensional]
};

export const ShapeDissectionScenesGeneratorSchema = {} as const;
export type ShapeDissectionScenesGeneratorConfig = ConfigFromSchema<typeof ShapeDissectionScenesGeneratorSchema>;
