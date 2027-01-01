import {Ability, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.Spreadsheet, Ability.VisualArticulation, Ability.Interpretation];
const displays = [
    [[Scope.BarGraph], 'bar'], [[Scope.PieChart], 'pie'], [[Scope.TimeSeriesPlot], 'line'],
    [[Scope.Histogram], 'histogram'], [[Scope.BoxPlot], 'box']
] as const;
const choices = displays.map(([labels]) => labels);

export const spec: ViewSpec = {
    viewId: 'chart-settings-preview',
    generalLabels: claims,
    compatibility: [requireTargetLabels('build-and-read-a-spreadsheet-chart', claims)]
};
export const ChartSettingsPreviewViewSchema = {chart: [choices.flat(), selectExactLabelSetMap(displays), choices]} as const;
export type ChartSettingsPreviewViewConfig = ConfigFromSchema<typeof ChartSettingsPreviewViewSchema>;
