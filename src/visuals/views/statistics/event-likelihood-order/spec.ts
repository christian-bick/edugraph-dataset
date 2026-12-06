import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'event-likelihood-order',
    generalLabels: [Scope.ProbabilityRepresentation, Ability.Interpretation],
    compatibility: [requireTargetLabels('rank-event-probabilities', [Area.ProbabilityModel, Area.NumericOrder, Scope.ProbabilityRepresentation, Ability.Interpretation])]
};

export const EventLikelihoodOrderViewSchema = {} as const;
export type EventLikelihoodOrderViewConfig = ConfigFromSchema<typeof EventLikelihoodOrderViewSchema>;
