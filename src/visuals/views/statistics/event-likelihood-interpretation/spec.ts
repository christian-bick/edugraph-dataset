import {Ability, Area, Scope} from 'edugraph-ts';
import {rejectTargetLabels, requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'event-likelihood-interpretation',
    generalLabels: [Scope.ProbabilityRepresentation, Ability.Interpretation],
    compatibility: [
        requireTargetLabels('interpret-one-assigned-event-probability', [Area.ProbabilityModel, Scope.ProbabilityRepresentation, Ability.Interpretation]),
        rejectTargetLabels('single-event-probability-has-no-ordering', [Area.NumericOrder])
    ]
};

export const EventLikelihoodInterpretationViewSchema = {} as const;
export type EventLikelihoodInterpretationViewConfig = ConfigFromSchema<typeof EventLikelihoodInterpretationViewSchema>;
