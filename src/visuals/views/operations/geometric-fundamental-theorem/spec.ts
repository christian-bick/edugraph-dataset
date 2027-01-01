import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'geometric-fundamental-theorem';
const task = [Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation,
    Scope.SymbolicAlgebraicRepresentation, Ability.DeductiveReasoning, Ability.VisualReception];
export const spec: ViewSpec = {
    viewId,
    generalLabels: [...task, Scope.SingleFrameOfReference],
    compatibility: [requireTargetLabels(viewId, [Area.AccumulationFunction, Area.FunctionLocalLimitBehavior,
        Area.FundamentalTheoremOfCalculus, ...task])]
};
export const GeometricFundamentalTheoremViewSchema = {} as const;
export type GeometricFundamentalTheoremViewConfig = ConfigFromSchema<typeof GeometricFundamentalTheoremViewSchema>;
