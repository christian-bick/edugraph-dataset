import {Ability} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'euclidean-definition-writing',
    generalLabels: [Ability.ConceptSpecification, Ability.TextualArticulation],
    compatibility: [requireTargetLabels('euclidean-definition-writing', [Ability.ConceptSpecification, Ability.TextualArticulation])]
};
export const EuclideanDefinitionWritingViewSchema = {} as const;
export type EuclideanDefinitionWritingViewConfig = ConfigFromSchema<typeof EuclideanDefinitionWritingViewSchema>;
