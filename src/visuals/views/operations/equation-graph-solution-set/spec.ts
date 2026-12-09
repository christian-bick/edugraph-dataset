import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'equation-graph-solution-set', generalLabels: [Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Ability.Interpretation, Ability.VisualReception],
    compatibility: [requireTargetLabels('equation-graph-solution-set', [Area.RelationSatisfaction, Area.OrderedCoordinatePair, Ability.Interpretation, Ability.VisualReception])]
};
export const EquationGraphSolutionSetViewSchema = {} as const;
export type EquationGraphSolutionSetViewConfig = ConfigFromSchema<typeof EquationGraphSolutionSetViewSchema>;
