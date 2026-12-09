import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'distribution-comparison-interpretation',
    generalLabels: [Ability.ResultInterpretation],
    compatibility: [requireTargetLabels('distribution-comparison-interpretation', [
        Area.EmpiricalDistributionShape, Area.StatisticalOutlier, Ability.ResultInterpretation
    ])]
};
export const DistributionComparisonInterpretationViewSchema = {} as const;
export type DistributionComparisonInterpretationViewConfig = ConfigFromSchema<typeof DistributionComparisonInterpretationViewSchema>;
