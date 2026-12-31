import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const experimentAreas = [Area.RandomExperiment, Area.SampleSpace, Area.ProbabilityEvent];
const vocabularyAbilities = [Ability.ConceptClassification, Ability.ActiveVocabulary];

export const spec: ViewSpec = {
    viewId: 'event-chance-vocabulary',
    generalLabels: vocabularyAbilities,
    compatibility: [
        requireTargetLabels('name-event-chances', [...experimentAreas, ...vocabularyAbilities]),
        {
            id: 'same-spinner-event-subsets',
            dependencies: [...experimentAreas, Area.ProbabilityModel].map(label => ({scope: 'generator' as const, label})),
            predicate: labels => experimentAreas.every(label => labels.exact('generator', label))
                && !labels.has('generator', Area.ProbabilityModel)
        }
    ]
};

export const EventChanceVocabularyViewSchema = {} as const;
export type EventChanceVocabularyViewConfig = ConfigFromSchema<typeof EventChanceVocabularyViewSchema>;
