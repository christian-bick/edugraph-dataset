import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.ConceptClassification, Ability.TextualReception];

export const spec: ViewSpec = {
    viewId: 'compound-event-identification',
    generalLabels: abilities,
    compatibility: [requireTargetLabels('identify-compound-event-outcomes', [
        Area.ProbabilityEvent, Area.SubsetIdentification, ...abilities
    ])]
};

export const CompoundEventIdentificationViewSchema = {} as const;
export type CompoundEventIdentificationViewConfig = ConfigFromSchema<typeof CompoundEventIdentificationViewSchema>;
