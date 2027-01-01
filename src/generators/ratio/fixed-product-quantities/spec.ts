import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'fixed-product-quantities',
    generalLabels: [Area.InverseProportionalDependence, Scope.RationalNumbers, Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero, Scope.NumbersSmaller1000, Scope.Base10, Scope.KilometerScale, Scope.HourIntervals]
};

export const FixedProductQuantitiesGeneratorSchema = {} as const;
export type FixedProductQuantitiesGeneratorConfig = ConfigFromSchema<typeof FixedProductQuantitiesGeneratorSchema>;
