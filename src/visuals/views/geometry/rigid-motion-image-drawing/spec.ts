import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const motions = [Area.Rotation, Area.Reflection, Area.Translation];
const claims = [Ability.SpatialGeneration, Ability.VisualArticulation];
export const spec: ViewSpec = {
    viewId: 'rigid-motion-image-drawing',
    generalLabels: claims,
    compatibility: [requireTargetLabels('rigid-motion-image-drawing', [Scope.TwoDimensional, ...claims]), {
        id: 'specified-rigid-motion',
        dependencies: motions.map(label => ({scope: 'target' as const, label})),
        predicate: context => motions.some(label => context.exact('target', label))
    }]
};
export const RigidMotionImageDrawingViewSchema = {} as const;
export type RigidMotionImageDrawingViewConfig = ConfigFromSchema<typeof RigidMotionImageDrawingViewSchema>;
