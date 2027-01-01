import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'proportional-dependence-pairs',
    generalLabels: [Area.DirectProportionalDependence, Area.InverseProportionalDependence,
        Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.NumbersSmaller100, Scope.Base10]
};

export const ProportionalDependencePairsGeneratorSchema = {} as const;
export type ProportionalDependencePairsGeneratorConfig = ConfigFromSchema<typeof ProportionalDependencePairsGeneratorSchema>;
