import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'proportional-unit-rate-slope',
    generalLabels: [Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Ability.Interpretation, Ability.VisualReception],
    compatibility: [
        requireTargetLabels('proportional-unit-rate-slope-task', [Area.Slope, Area.DirectProportionalDependence])
    ]
};
export const ProportionalUnitRateSlopeViewSchema = {} as const;
export type ProportionalUnitRateSlopeViewConfig = ConfigFromSchema<typeof ProportionalUnitRateSlopeViewSchema>;
