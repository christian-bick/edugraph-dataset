import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'trigonometric-identity-proof',
    generalLabels: [Ability.DeductiveReasoning, Scope.DirectProof],
    compatibility: [
        requireTargetLabels('trigonometric-identity-proof', [Ability.DeductiveReasoning, Scope.DirectProof]),
        {
            id: 'one-of-proof-identities',
            dependencies: [Area.PythagoreanTrigonometricIdentity, Area.TrigonometricAngleAdditionIdentities]
                .map(label => ({scope: 'target' as const, label})),
            predicate: context => context.exact('target', Area.PythagoreanTrigonometricIdentity)
                || context.exact('target', Area.TrigonometricAngleAdditionIdentities)
        }
    ]
};
export const TrigonometricIdentityProofViewSchema = {} as const;
export type TrigonometricIdentityProofViewConfig = ConfigFromSchema<typeof TrigonometricIdentityProofViewSchema>;
