import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.Spreadsheet, Scope.DataTable, Scope.BarGraph, Ability.Formalization, Ability.VisualArticulation];
export const spec: ViewSpec = {
    viewId: 'survey-linked-table-chart',
    generalLabels: claims,
    compatibility: [requireTargetLabels('survey-linked-table-chart', [Area.StatisticalVariable, Area.FrequencyDistribution, ...claims])]
};
export const SurveyLinkedTableChartViewSchema = {} as const;
export type SurveyLinkedTableChartViewConfig = ConfigFromSchema<typeof SurveyLinkedTableChartViewSchema>;
