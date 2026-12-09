import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'two-way-relative-frequency-interpretation',
    generalLabels: [Scope.TwoWayTable, Ability.Interpretation],
    compatibility: [requireTargetLabels('interpret-joint-marginal-conditional-shares', [
        Area.FrequencyDistribution, Area.ConditionalRelativeFrequency, Scope.TwoWayTable, Ability.Interpretation
    ])]
};
export const TwoWayRelativeFrequencyInterpretationViewSchema = {} as const;
export type TwoWayRelativeFrequencyInterpretationViewConfig = ConfigFromSchema<typeof TwoWayRelativeFrequencyInterpretationViewSchema>;
