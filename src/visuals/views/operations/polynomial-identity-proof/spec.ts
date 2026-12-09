import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'polynomial-identity-proof',
    generalLabels: [Ability.DeductiveReasoning, Scope.DirectProof],
    compatibility: [requireTargetLabels('polynomial-identity-proof', [Area.PolynomialRewriting, Scope.DirectProof])]
};
export const PolynomialIdentityProofViewSchema = {} as const;
export type PolynomialIdentityProofViewConfig = ConfigFromSchema<typeof PolynomialIdentityProofViewSchema>;
