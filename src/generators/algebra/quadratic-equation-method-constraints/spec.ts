import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'quadratic-equation-method-constraints',
    generalLabels: [Area.QuadraticExpressionDependence, Area.EquationSolving, Scope.SingleVariable]
};
export const QuadraticEquationMethodConstraintsGeneratorSchema = {} as const;
export type QuadraticEquationMethodConstraintsGeneratorConfig = ConfigFromSchema<typeof QuadraticEquationMethodConstraintsGeneratorSchema>;
