import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'signed-product-rule-derivation',
    generalLabels: [Ability.ProcedureDerivation, Scope.ArabicNumerals, Scope.Base10],
    compatibility: [requireTargetLabels('derive-product-signs-by-distributing', [Area.DistributiveLaw, Area.RulesOfSigns])]
};

export const SignedProductRuleDerivationViewSchema = {} as const;
export type SignedProductRuleDerivationViewConfig = ConfigFromSchema<typeof SignedProductRuleDerivationViewSchema>;
