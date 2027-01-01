import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'everyday-event-description',
    generalLabels: [Ability.TextualArticulation],
    compatibility: [requireTargetLabels('describe-an-everyday-random-experiment', [
        Area.RandomExperiment, Area.ProbabilityEvent, Area.SampleSpace, Ability.TextualArticulation
    ])]
};
export const EverydayEventDescriptionViewSchema = {} as const;
export type EverydayEventDescriptionViewConfig = ConfigFromSchema<typeof EverydayEventDescriptionViewSchema>;
