import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'contextual-affine-inequalities',
    generalLabels: [Area.AlgebraicModeling, Area.Inequality, Area.InequalitySolving, Scope.SingleVariable]
};
export const ContextualAffineInequalitiesGeneratorSchema = {} as const;
export type ContextualAffineInequalitiesGeneratorConfig = ConfigFromSchema<typeof ContextualAffineInequalitiesGeneratorSchema>;
