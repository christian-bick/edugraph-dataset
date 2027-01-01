import {Ability, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {numericalDisplayEvidence} from '../numerical-distribution-construction-policy.ts';

export const spec: ViewSpec = {
    viewId: 'read-distribution-plot', generalLabels: [Ability.Interpretation],
    compatibility: [requireTargetLabels('read-distribution', [Ability.Interpretation]), numericalDisplayEvidence]
};
export const ReadDistributionPlotViewSchema = {plot: [[Scope.Histogram, Scope.BoxPlot],
    selectExactLabelMap([[Scope.Histogram, 'histogram'], [Scope.BoxPlot, 'box-plot']] as const),
    [[Scope.Histogram], [Scope.BoxPlot]]]} as const;
export type ReadDistributionPlotViewConfig = ConfigFromSchema<typeof ReadDistributionPlotViewSchema>;
