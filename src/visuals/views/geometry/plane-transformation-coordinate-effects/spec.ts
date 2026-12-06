import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const participatingAreas = [Area.OrderedCoordinatePair] as const;

export const spec: ViewSpec = {
    viewId: 'plane-transformation-coordinate-effects',
    generalLabels: [Ability.SpatialInterpretation, Ability.TextualArticulation, Scope.CartesianCoordinateSystem],
    compatibility: [
        requireTargetLabels('coordinates-plane-motion-task', [Scope.CartesianCoordinateSystem]),
        {
            id: 'coordinates-plane-motion-relation',
            dependencies: participatingAreas.map(label => ({scope: 'generator' as const, label})),
            predicate: context => participatingAreas.some(label => context.exact('generator', label))
        }
    ]
};
export const PlaneTransformationCoordinateEffectsViewSchema = {} as const;
export type PlaneTransformationCoordinateEffectsViewConfig = ConfigFromSchema<typeof PlaneTransformationCoordinateEffectsViewSchema>;
