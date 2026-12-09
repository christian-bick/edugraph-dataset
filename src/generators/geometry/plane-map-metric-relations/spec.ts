import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'plane-map-metric-relations',
    generalLabels: [Area.EuclideanIsometry, Scope.TwoDimensional]
};
export const PlaneMapMetricRelationsGeneratorSchema = {} as const;
export type PlaneMapMetricRelationsGeneratorConfig = ConfigFromSchema<typeof PlaneMapMetricRelationsGeneratorSchema>;
