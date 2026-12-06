import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'proportional-line-graphing',
    generalLabels: [Area.LineGraphing, Scope.CartesianCoordinateSystem, Ability.VisualArticulation],
    compatibility: [
        requireTargetLabels('proportional-line-graphing-task', [Area.LineGraphing, Area.DirectProportionalDependence])
    ]
};
export const ProportionalLineGraphingViewSchema = {} as const;
export type ProportionalLineGraphingViewConfig = ConfigFromSchema<typeof ProportionalLineGraphingViewSchema>;
