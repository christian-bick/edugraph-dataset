import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'rectangle-sum-limit';
const task = [Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Scope.SymbolicAlgebraicRepresentation,
    Ability.ProcedureExecution, Ability.VisualReception];
export const spec: ViewSpec = {
    viewId,
    generalLabels: [...task, Scope.SingleFrameOfReference],
    compatibility: [requireTargetLabels(viewId, [Area.DefiniteIntegral, Area.RiemannSum, Area.SequenceConvergence, ...task])]
};
export const RectangleSumLimitViewSchema = {} as const;
export type RectangleSumLimitViewConfig = ConfigFromSchema<typeof RectangleSumLimitViewSchema>;
