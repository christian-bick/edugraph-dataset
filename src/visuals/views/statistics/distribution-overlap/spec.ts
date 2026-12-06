import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'distribution-overlap',
    generalLabels: [Scope.LinePlot, Ability.ProcedureExecution, Ability.ResultInterpretation],
    compatibility: [requireTargetLabels('compare-sample-centers-in-spread-units',
        [Area.Difference, Area.Division, Scope.LinePlot, Ability.ProcedureExecution, Ability.ResultInterpretation])]
};

export const DistributionOverlapViewSchema = {} as const;
export type DistributionOverlapViewConfig = ConfigFromSchema<typeof DistributionOverlapViewSchema>;
