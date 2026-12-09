import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const motions = [Area.Rotation, Area.Reflection, Area.Translation];
const claims = [Ability.ProcedureExecution, Ability.TextualReception];
export const spec: ViewSpec = {
    viewId: 'rigid-motion-image-correspondence',
    generalLabels: claims,
    compatibility: [requireTargetLabels('rigid-motion-image-correspondence', [Scope.TwoDimensional, ...claims]), {
        id: 'specified-rigid-motion',
        dependencies: motions.map(label => ({scope: 'target' as const, label})),
        predicate: context => motions.some(label => context.exact('target', label))
    }]
};
export const RigidMotionImageCorrespondenceViewSchema = {} as const;
export type RigidMotionImageCorrespondenceViewConfig = ConfigFromSchema<typeof RigidMotionImageCorrespondenceViewSchema>;
