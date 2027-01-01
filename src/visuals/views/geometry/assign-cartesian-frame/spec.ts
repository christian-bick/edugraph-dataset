import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.SpatialInterpretation, Ability.Formalization];
export const spec: ViewSpec = {viewId: 'assign-cartesian-frame', generalLabels: claims,
    compatibility: [requireTargetLabels('assign-a-cartesian-frame', [Scope.CartesianCoordinateSystem, ...claims])]};
export const AssignCartesianFrameViewSchema = {} as const;
export type AssignCartesianFrameViewConfig = ConfigFromSchema<typeof AssignCartesianFrameViewSchema>;
