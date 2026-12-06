import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const ScaleDrawingReproductionsGeneratorSchema = {} as const;
export type ScaleDrawingReproductionsGeneratorConfig = ConfigFromSchema<typeof ScaleDrawingReproductionsGeneratorSchema>;

export const spec: GeneratorSpec = {
    generatorId: 'scale-drawing-reproductions',
    generalLabels: [Area.SimilarityRelation, Area.ProportionalScaling, Area.ShapeResizingConservation]
};
