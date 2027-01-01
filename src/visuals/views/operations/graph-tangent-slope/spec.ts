import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'graph-tangent-slope';
const presentation = [Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Ability.ProcedureExecution, Ability.VisualReception];
export const spec: ViewSpec = {
    viewId,
    generalLabels: [...presentation, Scope.SingleFrameOfReference],
    compatibility: [requireTargetLabels(viewId, [Area.FunctionSlope, Area.InstantaneousRateOfChange, ...presentation])]
};
export const GraphTangentSlopeViewSchema = {} as const;
export type GraphTangentSlopeViewConfig = ConfigFromSchema<typeof GraphTangentSlopeViewSchema>;
