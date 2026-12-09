import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'polynomial-identity-consequence',
    generalLabels: [Ability.Interpretation],
    compatibility: [requireTargetLabels('polynomial-identity-consequence', [Area.PolynomialRewriting])]
};
export const PolynomialIdentityConsequenceViewSchema = {} as const;
export type PolynomialIdentityConsequenceViewConfig = ConfigFromSchema<typeof PolynomialIdentityConsequenceViewSchema>;
