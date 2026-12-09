import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'equation-system-transformations',
    generalLabels: [
        Area.SystemOfEquations, Area.SolutionSet, Area.ConstraintTransformationLogic, Area.SystemRewriting,
        Scope.TwoVariables
    ]
};

export const EquationSystemTransformationsGeneratorSchema = {} as const;
export type EquationSystemTransformationsGeneratorConfig = ConfigFromSchema<typeof EquationSystemTransformationsGeneratorSchema>;
