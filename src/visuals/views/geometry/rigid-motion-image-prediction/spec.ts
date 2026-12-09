import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const motions = [Area.Rotation, Area.Reflection, Area.Translation];
const claims = [Ability.SpatialImagination, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'rigid-motion-image-prediction',
    generalLabels: claims,
    compatibility: [requireTargetLabels('rigid-motion-image-prediction', [Scope.TwoDimensional, ...claims]), {
        id: 'specified-rigid-motion',
        dependencies: motions.map(label => ({scope: 'target' as const, label})),
        predicate: context => motions.some(label => context.exact('target', label))
    }]
};
export const RigidMotionImagePredictionViewSchema = {} as const;
export type RigidMotionImagePredictionViewConfig = ConfigFromSchema<typeof RigidMotionImagePredictionViewSchema>;
