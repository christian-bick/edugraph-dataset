import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'quotient-sign-explanation',
    generalLabels: [Ability.ProcedureUnderstanding, Scope.ArabicNumerals, Scope.Base10],
    compatibility: [requireTargetLabels('equivalent-integer-quotient-signs', [
        Area.Division, Area.RulesOfSigns, Area.FractionEquivalence, Ability.ProcedureUnderstanding
    ])]
};

export const QuotientSignExplanationViewSchema = {} as const;
export type QuotientSignExplanationViewConfig = ConfigFromSchema<typeof QuotientSignExplanationViewSchema>;
