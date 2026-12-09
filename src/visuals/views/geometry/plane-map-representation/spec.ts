import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.SpatialGeneration, Ability.VisualArticulation];
export const spec: ViewSpec = {
    viewId: 'plane-map-representation',
    generalLabels: claims,
    compatibility: [requireTargetLabels('plane-map-representation', [Scope.TwoDimensional, ...claims]), {
        id: 'plain-plane-map',
        dependencies: [{scope: 'target', label: Area.GeometricTransformations}],
        predicate: context => context.exact('target', Area.GeometricTransformations)
    }]
};
export const PlaneMapRepresentationViewSchema = {} as const;
export type PlaneMapRepresentationViewConfig = ConfigFromSchema<typeof PlaneMapRepresentationViewSchema>;
