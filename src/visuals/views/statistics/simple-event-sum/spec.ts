import {Ability, Area, Scope} from 'edugraph-ts';
import {rejectTargetLabels, requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'simple-event-sum',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [
        requireTargetLabels('sum-the-given-event-weights', [Area.ProbabilityEvent, Area.DiscreteProbabilityDistribution, Ability.ProcedureExecution]),
        rejectTargetLabels('keep-written-event-sums-separate-from-spreadsheet-formulas', [Scope.Spreadsheet])
    ]
};
export const SimpleEventSumViewSchema = {} as const;
export type SimpleEventSumViewConfig = ConfigFromSchema<typeof SimpleEventSumViewSchema>;
