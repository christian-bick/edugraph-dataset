import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'trigonometric-identity-application',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [
        requireTargetLabels('trigonometric-identity-application', [Ability.ProcedureExecution]),
        {
            id: 'one-of-application-identities',
            dependencies: [Area.PythagoreanTrigonometricIdentity, Area.TrigonometricAngleAdditionIdentities]
                .map(label => ({scope: 'target' as const, label})),
            predicate: context => context.exact('target', Area.PythagoreanTrigonometricIdentity)
                || context.exact('target', Area.TrigonometricAngleAdditionIdentities)
        }
    ]
};
export const TrigonometricIdentityApplicationViewSchema = {} as const;
export type TrigonometricIdentityApplicationViewConfig = ConfigFromSchema<typeof TrigonometricIdentityApplicationViewSchema>;
