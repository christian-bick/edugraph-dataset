import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'polynomial-remainder-factor-explanation',
    generalLabels: [Ability.Interpretation],
    compatibility: [requireTargetLabels('polynomial-remainder-factor-explanation', [Area.PolynomialRemainderTheorem, Area.PolynomialFactorTheorem])]
};
export const PolynomialRemainderFactorExplanationViewSchema = {} as const;
export type PolynomialRemainderFactorExplanationViewConfig = ConfigFromSchema<typeof PolynomialRemainderFactorExplanationViewSchema>;
