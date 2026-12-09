import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'normal-model-applicability',
    generalLabels: [Ability.ProcedureApplicability],
    compatibility: [requireTargetLabels('normal-model-applicability', [
        Area.NormalDistribution, Area.EmpiricalDistributionShape, Ability.ProcedureApplicability
    ])]
};
export const NormalModelApplicabilityViewSchema = {} as const;
export type NormalModelApplicabilityViewConfig = ConfigFromSchema<typeof NormalModelApplicabilityViewSchema>;
