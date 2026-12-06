import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'pythagorean-coordinate-distance',
    generalLabels: [Ability.ProcedureExecution, Scope.CartesianCoordinateSystem],
    compatibility: [
        requireTargetLabels('pythagorean-coordinate-distance-request', [Area.CoordinateDistance]),
        {
            id: 'pythagorean-coordinate-distance-support',
            dependencies: [{scope: 'generator', label: Area.CoordinateDistance}],
            predicate: context => context.exact('generator', Area.CoordinateDistance)
        }
    ]
};
export const PythagoreanCoordinateDistanceViewSchema = {} as const;
export type PythagoreanCoordinateDistanceViewConfig = ConfigFromSchema<typeof PythagoreanCoordinateDistanceViewSchema>;
