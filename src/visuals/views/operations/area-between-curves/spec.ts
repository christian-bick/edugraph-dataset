import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Scope.SymbolicAlgebraicRepresentation,
    Ability.Formalization, Ability.ProcedureExecution, Ability.VisualReception];
export const spec: ViewSpec = {viewId: 'area-between-curves', generalLabels: claims,
    compatibility: [requireTargetLabels('area-between-bounding-curves', [Area.AreaIntegration, Area.DefiniteIntegral, ...claims])]};
export const AreaBetweenCurvesViewSchema = {} as const;
export type AreaBetweenCurvesViewConfig = ConfigFromSchema<typeof AreaBetweenCurvesViewSchema>;
