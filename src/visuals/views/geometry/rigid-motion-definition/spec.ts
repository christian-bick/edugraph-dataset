import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.ConceptDerivation, Ability.TextualArticulation];
const motions = [Area.Rotation, Area.Reflection, Area.Translation];
export const spec: ViewSpec = {
    viewId: 'rigid-motion-definition',
    generalLabels: claims,
    compatibility: [requireTargetLabels('rigid-motion-definition', claims), {
        id: 'named-rigid-motion',
        dependencies: motions.map(label => ({scope: 'target' as const, label})),
        predicate: context => motions.some(label => context.exact('target', label))
    }]
};
export const RigidMotionDefinitionViewSchema = {} as const;
export type RigidMotionDefinitionViewConfig = ConfigFromSchema<typeof RigidMotionDefinitionViewSchema>;
