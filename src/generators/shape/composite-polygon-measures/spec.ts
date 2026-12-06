import {Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../lib/target-policies.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const CompositePolygonMeasuresGeneratorSchema = {} as const;
export type CompositePolygonMeasuresGeneratorConfig = ConfigFromSchema<typeof CompositePolygonMeasuresGeneratorSchema>;

export const spec: GeneratorSpec = {
    generatorId: 'composite-polygon-measures',
    generalLabels: [Area.AreaCalculation, Area.ShapeDecomposition, Area.Addition, Area.Pentagon],
    compatibility: [requireTargetLabels('pentagonal-piece-area', [Area.Pentagon, Area.Addition])]
};
