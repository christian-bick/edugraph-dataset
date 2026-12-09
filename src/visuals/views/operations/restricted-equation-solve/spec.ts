import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'restricted-equation-solve',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('restricted-equation-solve', [Area.EquationSolving, Scope.SingleVariable, Ability.ProcedureExecution])]
};
export const RestrictedEquationSolveViewSchema = {} as const;
export type RestrictedEquationSolveViewConfig = ConfigFromSchema<typeof RestrictedEquationSolveViewSchema>;
