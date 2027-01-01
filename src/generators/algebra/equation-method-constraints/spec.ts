import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'equation-method-constraints',
    generalLabels: [Area.AffineExpressionDependence, Area.EquationSolving, Scope.SingleVariable]
};
export const EquationMethodConstraintsGeneratorSchema = {} as const;
export type EquationMethodConstraintsGeneratorConfig = ConfigFromSchema<typeof EquationMethodConstraintsGeneratorSchema>;
