import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'linear-system-graphical-estimate',
    generalLabels: [Scope.CartesianCoordinateSystem, Area.LineGraphing, Ability.VisualArticulation],
    compatibility: [
        requireTargetLabels('linear-system-graphical-estimate-task', [Area.IntersectionRelation, Area.NumericApproximation]),
        {
            id: 'linear-system-graphical-estimate-profile',
            dependencies: [{scope: 'generator', label: Area.NumericApproximation}],
            predicate: labels => labels.exact('generator', Area.NumericApproximation)
        }
    ]
};
export const LinearSystemGraphicalEstimateViewSchema = {} as const;
export type LinearSystemGraphicalEstimateViewConfig = ConfigFromSchema<typeof LinearSystemGraphicalEstimateViewSchema>;
