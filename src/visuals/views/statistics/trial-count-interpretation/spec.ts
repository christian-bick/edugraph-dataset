import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.InductiveReasoning, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'trial-count-interpretation',
    generalLabels: claims,
    compatibility: [requireTargetLabels('trial-count-interpretation', [Area.LawOfLargeNumbers, Area.RelativeFrequency,
        Area.RepeatedIndependentTrials, Scope.ObservedDataEvidence, ...claims])]
};
export const TrialCountInterpretationViewSchema = {} as const;
export type TrialCountInterpretationViewConfig = ConfigFromSchema<typeof TrialCountInterpretationViewSchema>;
