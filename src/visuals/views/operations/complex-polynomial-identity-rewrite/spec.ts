import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'complex-polynomial-identity-rewrite',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('complex-polynomial-identity-rewrite', [Scope.ComplexNumbers, Ability.ProcedureExecution])]
};
export const ComplexPolynomialIdentityRewriteViewSchema = {} as const;
export type ComplexPolynomialIdentityRewriteViewConfig = ConfigFromSchema<typeof ComplexPolynomialIdentityRewriteViewSchema>;
