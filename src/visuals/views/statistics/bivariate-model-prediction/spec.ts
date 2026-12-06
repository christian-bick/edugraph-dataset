import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const capabilities = [Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution];
export const spec: ViewSpec = {
    viewId: 'bivariate-model-prediction',
    generalLabels: capabilities,
    compatibility: [requireTargetLabels('bivariate-model-prediction-task', [Area.RegressionModel, Area.AffineExpressionDependence, Area.Equation, ...capabilities])]
};
export const BivariateModelPredictionViewSchema = {} as const;
export type BivariateModelPredictionViewConfig = ConfigFromSchema<typeof BivariateModelPredictionViewSchema>;
