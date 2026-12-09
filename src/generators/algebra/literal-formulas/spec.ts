import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'literal-formulas',
    generalLabels: [Area.Equation, Area.EquationSolving, Area.Parameter,
        Area.ConstraintTransformationLogic, Scope.SingleVariable]
};
export const LiteralFormulasGeneratorSchema = {} as const;
export type LiteralFormulasGeneratorConfig = ConfigFromSchema<typeof LiteralFormulasGeneratorSchema>;
