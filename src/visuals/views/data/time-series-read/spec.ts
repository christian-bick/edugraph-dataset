import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.TimeSeriesPlot, Ability.Interpretation];
export const spec: ViewSpec = {
    viewId: 'time-series-read', generalLabels: claims,
    compatibility: [requireTargetLabels('time-series-read-dated-observations', [Area.StatisticalVariable, ...claims])]
};
export const TimeSeriesReadViewSchema = {} as const;
export type TimeSeriesReadViewConfig = ConfigFromSchema<typeof TimeSeriesReadViewSchema>;
