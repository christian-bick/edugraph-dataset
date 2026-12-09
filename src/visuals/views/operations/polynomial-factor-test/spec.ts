import {Ability, Area} from 'edugraph-ts';
import {random} from '../../../../lib/random.ts';
import {ontologyNeutral} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'polynomial-factor-test',
    generalLabels: [Ability.LogicalInference],
    compatibility: [requireTargetLabels('polynomial-factor-test', [Area.PolynomialFactorTheorem])]
};
const pickPremise = () => random() < 0.5 ? 'from-value' as const : 'from-factor' as const;
export const PolynomialFactorTestViewSchema = {
    direction: ontologyNeutral(pickPremise)
} as const;
export type PolynomialFactorTestViewConfig = ConfigFromSchema<typeof PolynomialFactorTestViewSchema>;
