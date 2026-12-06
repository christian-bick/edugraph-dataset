import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'integer-quotient-domain-explanation',
    generalLabels: [Ability.Interpretation],
    compatibility: [requireTargetLabels('integer-quotient-domain', [
        Area.Division, Area.NumberOperationResultTypes, Area.RationalNumberCharacterization, Ability.Interpretation
    ])]
};

export const IntegerQuotientDomainExplanationViewSchema = {} as const;
export type IntegerQuotientDomainExplanationViewConfig = ConfigFromSchema<typeof IntegerQuotientDomainExplanationViewSchema>;
