import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.PieChart, Ability.Interpretation];
export const spec: ViewSpec = {
    viewId: 'pie-chart-read', generalLabels: claims,
    compatibility: [requireTargetLabels('pie-chart-read-category-shares', [Area.RelativeFrequency, ...claims])]
};
export const PieChartReadViewSchema = {} as const;
export type PieChartReadViewConfig = ConfigFromSchema<typeof PieChartReadViewSchema>;
