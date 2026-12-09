import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'distribution-summary-comparison',
    generalLabels: [Ability.ProcedureApplicability, Ability.ResultInterpretation],
    compatibility: [requireTargetLabels('distribution-summary-comparison', [
        Area.EmpiricalDistributionShape, Ability.ProcedureApplicability, Ability.ResultInterpretation
    ])]
};
export const DistributionSummaryComparisonViewSchema = {} as const;
export type DistributionSummaryComparisonViewConfig = ConfigFromSchema<typeof DistributionSummaryComparisonViewSchema>;
