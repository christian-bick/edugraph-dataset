import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'plane-point-function-relations',
    generalLabels: [
        Area.GeometricTransformations, Area.FunctionCorrespondence, Area.FunctionDomain, Area.FunctionCodomain,
        Scope.TwoDimensional
    ]
};
export const PlanePointFunctionRelationsGeneratorSchema = {} as const;
export type PlanePointFunctionRelationsGeneratorConfig = ConfigFromSchema<typeof PlanePointFunctionRelationsGeneratorSchema>;
