import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'parameterized-linear-equation-solve',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('parameterized-linear-equation-solve', [
        Area.EquationSolving, Area.Parameter, Ability.ProcedureExecution
    ])]
};
export const ParameterizedLinearEquationSolveViewSchema = {} as const;
export type ParameterizedLinearEquationSolveViewConfig = ConfigFromSchema<typeof ParameterizedLinearEquationSolveViewSchema>;
