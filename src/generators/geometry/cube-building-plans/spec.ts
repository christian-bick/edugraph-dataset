import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'cube-building-plans',
    generalLabels: [
        Area.SpatialPosition, Area.Cube, Scope.ThreeDimensional, Scope.Base10, Scope.IntegerNumbers,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithZero, Scope.NumbersSmaller5
    ]
};

export const CubeBuildingPlansGeneratorSchema = {} as const;
export type CubeBuildingPlansGeneratorConfig = ConfigFromSchema<typeof CubeBuildingPlansGeneratorSchema>;
