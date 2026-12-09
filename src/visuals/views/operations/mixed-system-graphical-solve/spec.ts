import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'mixed-system-graphical-solve', generalLabels: [Area.IntersectionRelation, Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Ability.VisualArticulation],
    compatibility: [requireTargetLabels('mixed-system-graphical-solve', [Area.SystemSolving, Area.AffineExpressionDependence, Area.QuadraticExpressionDependence, Ability.VisualArticulation])]
};
export const MixedSystemGraphicalSolveViewSchema = {} as const;
export type MixedSystemGraphicalSolveViewConfig = ConfigFromSchema<typeof MixedSystemGraphicalSolveViewSchema>;
