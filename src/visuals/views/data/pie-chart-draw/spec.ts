import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.PieChart, Ability.VisualArticulation];
export const spec: ViewSpec = {
    viewId: 'pie-chart-draw', generalLabels: claims,
    compatibility: [requireTargetLabels('pie-chart-draw-category-shares', [Area.RelativeFrequency, ...claims])]
};
export const PieChartDrawViewSchema = {} as const;
export type PieChartDrawViewConfig = ConfigFromSchema<typeof PieChartDrawViewSchema>;
