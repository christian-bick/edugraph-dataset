import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'event-subset-description',
    generalLabels: [Ability.ConceptSpecification],
    compatibility: [requireTargetLabels('describe-spinner-event', [
        Area.ProbabilityEvent, Area.SampleSpace, Ability.ConceptSpecification
    ])]
};

export const EventSubsetDescriptionViewSchema = {} as const;
export type EventSubsetDescriptionViewConfig = ConfigFromSchema<typeof EventSubsetDescriptionViewSchema>;
