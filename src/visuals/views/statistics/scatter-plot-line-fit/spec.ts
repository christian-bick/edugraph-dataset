import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const capabilities = [Area.LineGraphing, Scope.ScatterPlot, Ability.VisualArticulation];
export const spec: ViewSpec = {
    viewId: 'scatter-plot-line-fit',
    generalLabels: capabilities,
    compatibility: [requireTargetLabels('scatter-plot-line-fit-task', [Area.RegressionModel, Area.AffineExpressionDependence, ...capabilities])]
};
export const ScatterPlotLineFitViewSchema = {} as const;
export type ScatterPlotLineFitViewConfig = ConfigFromSchema<typeof ScatterPlotLineFitViewSchema>;
