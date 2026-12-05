import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'signed-product-rule-derivation',
    generalLabels: [Ability.ProcedureDerivation],
    compatibility: [requireTargetLabels('derive-product-signs-by-distributing', [Area.DistributiveLaw, Area.RulesOfSigns])]
};

export const SignedProductRuleDerivationViewSchema = {} as const;
