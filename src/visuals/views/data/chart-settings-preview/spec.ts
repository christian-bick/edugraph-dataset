import {Ability, Area, Scope} from 'edugraph-ts';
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
const sourceProfiles = [
    [Scope.BarGraph, [Area.FrequencyDistribution]],
    [Scope.PieChart, [Area.RelativeFrequency]],
    [Scope.TimeSeriesPlot, [Area.StatisticalVariable]],
    [Scope.Histogram, [Area.FrequencyDistribution]],
    [Scope.BoxPlot, [Area.Median, Area.Quartile]]
] as const;

export const spec: ViewSpec = {
    viewId: 'chart-settings-preview',
    generalLabels: claims,
    compatibility: [
        requireTargetLabels('build-and-read-a-spreadsheet-chart', claims),
        {
            id: 'chart-source-profile',
            dependencies: [
                ...choices.flat().map(label => ({scope: 'view' as const, label})),
                ...[...new Set(sourceProfiles.flatMap(([, areas]) => [...areas]))]
                    .map(label => ({scope: 'generator' as const, label}))
            ],
            predicate: labels => sourceProfiles.some(([label, areas]) =>
                labels.exact('view', label) && areas.every(area => labels.exact('generator', area)))
        }
    ]
};
export const ChartSettingsPreviewViewSchema = {chart: [choices.flat(), selectExactLabelSetMap(displays), choices]} as const;
export type ChartSettingsPreviewViewConfig = ConfigFromSchema<typeof ChartSettingsPreviewViewSchema>;
