import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const capabilities = [Scope.ScatterPlot, Ability.Evaluation];
export const spec: ViewSpec = {
    viewId: 'scatter-plot-fit-assessment',
    generalLabels: capabilities,
    compatibility: [requireTargetLabels('scatter-plot-fit-assessment-task', [Area.RegressionModel, Area.AffineExpressionDependence, Area.RegressionResidual, ...capabilities])]
};
export const ScatterPlotFitAssessmentViewSchema = {} as const;
export type ScatterPlotFitAssessmentViewConfig = ConfigFromSchema<typeof ScatterPlotFitAssessmentViewSchema>;
