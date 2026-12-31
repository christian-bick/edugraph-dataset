import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.Interpretation, Ability.TextualArticulation];

export const spec: ViewSpec = {
    viewId: 'power-factor-explanation',
    generalLabels: [Scope.ArabicNumerals, Scope.Base10, ...claims],
    compatibility: [requireTargetLabels('explain-equal-power-factors', [
        Area.Exponentiation, Area.PowerBase, Area.Exponent, Scope.PositiveExponent, Scope.IntegerExponent, ...claims
    ])]
};

export const PowerFactorExplanationViewSchema = {} as const;
export type PowerFactorExplanationViewConfig = ConfigFromSchema<typeof PowerFactorExplanationViewSchema>;
