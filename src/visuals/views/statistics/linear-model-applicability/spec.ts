import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const capabilities = [Scope.ScatterPlot, Ability.ProcedureApplicability];
export const spec: ViewSpec = {
    viewId: 'linear-model-applicability',
    generalLabels: capabilities,
    compatibility: [requireTargetLabels('linear-model-applicability-task', [Area.RegressionModel, Area.AffineExpressionDependence, ...capabilities])]
};
export const LinearModelApplicabilityViewSchema = {} as const;
export type LinearModelApplicabilityViewConfig = ConfigFromSchema<typeof LinearModelApplicabilityViewSchema>;
