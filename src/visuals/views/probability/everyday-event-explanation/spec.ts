import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'everyday-event-explanation',
    generalLabels: [Ability.TextualArticulation, Ability.ConceptClassification],
    compatibility: [
        requireTargetLabels('everyday-event-explanation', [Ability.TextualArticulation, Ability.ConceptClassification]),
        {
            id: 'one-of-everyday-event-explanation-topics',
            dependencies: [Area.EventIndependence, Area.ConditionalProbability].map(label => ({scope: 'target' as const, label})),
            predicate: context => context.exact('target', Area.EventIndependence) || context.exact('target', Area.ConditionalProbability)
        }
    ]
};
export const EverydayEventExplanationViewSchema = {} as const;
export type EverydayEventExplanationViewConfig = ConfigFromSchema<typeof EverydayEventExplanationViewSchema>;
