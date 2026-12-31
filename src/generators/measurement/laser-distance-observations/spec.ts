import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'laser-distance-observations',
    generalLabels: [
        Area.MeasuringLength, Scope.MeterScale, Scope.DecimalNumbers, Scope.Base10,
        Scope.NumbersSmaller10, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero
    ]
};

export const LaserDistanceObservationsGeneratorSchema = {} as const;
export type LaserDistanceObservationsGeneratorConfig = ConfigFromSchema<typeof LaserDistanceObservationsGeneratorSchema>;
