import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
export const spec: GeneratorSpec = {
    generatorId:'mixed-linear-quadratic-systems', generalLabels:[Area.SystemOfEquations,Area.SystemSolving,
        Area.AffineExpressionDependence,Area.QuadraticExpressionDependence,Scope.TwoVariables]
};
export const MixedLinearQuadraticSystemsGeneratorSchema = {} as const;
export type MixedLinearQuadraticSystemsGeneratorConfig = ConfigFromSchema<typeof MixedLinearQuadraticSystemsGeneratorSchema>;
