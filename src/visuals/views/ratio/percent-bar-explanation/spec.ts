import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'percent-bar-explanation',
    generalLabels: [Scope.BarModel, Scope.ArabicNumerals, Scope.Base10, Ability.Interpretation, Ability.TextualArticulation],
    compatibility: [requireTargetLabels('explain-scale-as-a-percent-of-the-reference', [
        Area.PercentageRateApplication, Area.PercentageEquivalence, Area.ProportionalScaling,
        Scope.BarModel, Ability.Interpretation, Ability.TextualArticulation
    ])]
};

export const PercentBarExplanationViewSchema = {} as const;
export type PercentBarExplanationViewConfig = ConfigFromSchema<typeof PercentBarExplanationViewSchema>;
