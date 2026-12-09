import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'trigonometric-equation-solving', generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('trigonometric-equation-solving', [Area.EquationSolving, Ability.ProcedureExecution])]};
export const TrigonometricEquationSolvingViewSchema = {} as const;
export type TrigonometricEquationSolvingViewConfig = ConfigFromSchema<typeof TrigonometricEquationSolvingViewSchema>;
