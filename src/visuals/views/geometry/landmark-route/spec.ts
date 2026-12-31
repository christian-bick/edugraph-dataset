import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'landmark-route',
    generalLabels: [Scope.SingleFrameOfReference, Ability.SpatialNavigation],
    compatibility: [requireTargetLabels('landmark-route', [Area.SpatialPosition, Ability.SpatialNavigation])]
};

export const LandmarkRouteViewSchema = {} as const;
export type LandmarkRouteViewConfig = ConfigFromSchema<typeof LandmarkRouteViewSchema>;
