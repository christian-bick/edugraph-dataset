import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'circle-equation-parameter-recovery', generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('circle-equation-parameter-recovery', [Area.Circle, Area.CompletingSquare, Ability.ProcedureExecution])]
};
export const CircleEquationParameterRecoveryViewSchema = {} as const;
export type CircleEquationParameterRecoveryViewConfig = ConfigFromSchema<typeof CircleEquationParameterRecoveryViewSchema>;
