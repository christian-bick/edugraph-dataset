import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'function-graph-equation-membership',
    generalLabels: [Area.FunctionNotation, Scope.SymbolicAlgebraicRepresentation, Scope.GraphicalAlgebraicRepresentation,
        Scope.CartesianCoordinateSystem, Ability.Interpretation, Ability.VisualReception],
    compatibility: [requireTargetLabels('interpret-function-graph-equation', [Area.NumericFunction, Area.OrderedCoordinatePair,
        Area.Equation, Area.RelationSatisfaction, Area.FunctionNotation, Ability.Interpretation, Ability.VisualReception])]
};
export const FunctionGraphEquationMembershipViewSchema = {} as const;
export type FunctionGraphEquationMembershipViewConfig = ConfigFromSchema<typeof FunctionGraphEquationMembershipViewSchema>;
