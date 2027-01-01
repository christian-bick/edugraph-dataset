import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.ThreeDimensional, Ability.ProcedureExecution];
export const spec: ViewSpec = {viewId: 'projection-distance-compute', generalLabels: claims,
    compatibility: [requireTargetLabels('spatial-point-orthogonal-projection', [Area.Point, Area.OrthogonalProjection, Area.CoordinateDistance, ...claims])]};
export const ProjectionDistanceComputeViewSchema = {} as const;
export type ProjectionDistanceComputeViewConfig = ConfigFromSchema<typeof ProjectionDistanceComputeViewSchema>;
