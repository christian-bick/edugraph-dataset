import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Area.PointPlotting, Ability.VisualArticulation, Ability.Evaluation];
export const spec: ViewSpec = {viewId: 'residual-plot-fit-assessment', generalLabels: claims,
    compatibility: [requireTargetLabels('draw-and-assess-residuals', [Area.RegressionResidual, ...claims])]};
export const ResidualPlotFitAssessmentViewSchema = {} as const;
export type ResidualPlotFitAssessmentViewConfig = ConfigFromSchema<typeof ResidualPlotFitAssessmentViewSchema>;
