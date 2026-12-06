import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const capabilities = [Area.PointPlotting, Scope.ScatterPlot, Ability.VisualArticulation];
export const spec: ViewSpec = {
    viewId: 'scatter-plot-construction',
    generalLabels: capabilities,
    compatibility: [requireTargetLabels('scatter-plot-construction-task', [Area.OrderedCoordinatePair, ...capabilities])]
};
export const ScatterPlotConstructionViewSchema = {} as const;
export type ScatterPlotConstructionViewConfig = ConfigFromSchema<typeof ScatterPlotConstructionViewSchema>;
