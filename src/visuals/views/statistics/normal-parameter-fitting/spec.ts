import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'normal-parameter-fitting',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('normal-parameter-fitting', [
        Area.NormalDistribution, Area.ParameterEstimation, Ability.ProcedureExecution
    ])]
};
export const NormalParameterFittingViewSchema = {} as const;
export type NormalParameterFittingViewConfig = ConfigFromSchema<typeof NormalParameterFittingViewSchema>;
