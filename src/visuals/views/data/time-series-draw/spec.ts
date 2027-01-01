import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.TimeSeriesPlot, Ability.VisualArticulation];
export const spec: ViewSpec = {
    viewId: 'time-series-draw', generalLabels: claims,
    compatibility: [requireTargetLabels('time-series-draw-dated-observations', [Area.StatisticalVariable, ...claims])]
};
export const TimeSeriesDrawViewSchema = {} as const;
export type TimeSeriesDrawViewConfig = ConfigFromSchema<typeof TimeSeriesDrawViewSchema>;
