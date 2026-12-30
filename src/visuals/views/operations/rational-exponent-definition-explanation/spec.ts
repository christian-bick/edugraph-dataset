import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'rational-exponent-definition-explanation',
    generalLabels: [Ability.DeductiveReasoning, Ability.TextualArticulation, Scope.ArabicNumerals, Scope.Base10],
    compatibility: [requireTargetLabels('rational-exponent-definition-explanation', [Area.Root, Scope.IntegerExponent, Ability.DeductiveReasoning, Ability.TextualArticulation])]
};

export const RationalExponentDefinitionExplanationViewSchema = {} as const;
export type RationalExponentDefinitionExplanationViewConfig = ConfigFromSchema<typeof RationalExponentDefinitionExplanationViewSchema>;
