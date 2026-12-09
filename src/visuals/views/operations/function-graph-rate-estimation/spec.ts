import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'function-graph-rate-estimation',
    generalLabels: [Ability.ProcedureExecution, Ability.VisualReception, Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem],
    compatibility: [requireTargetLabels('function-graph-rate-estimation', [
        Area.AverageRateOfChange, Ability.ProcedureExecution, Area.NumericApproximation
    ])]
};
export const FunctionGraphRateEstimationViewSchema = {} as const;
export type FunctionGraphRateEstimationViewConfig = ConfigFromSchema<typeof FunctionGraphRateEstimationViewSchema>;
