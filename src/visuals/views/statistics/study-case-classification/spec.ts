import {Ability} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'study-case-classification',
    generalLabels: [Ability.ConceptClassification],
    compatibility: [requireTargetLabels('classify-study-design', [Ability.ConceptClassification])]
};
export const StudyCaseClassificationViewSchema = {} as const;
export type StudyCaseClassificationViewConfig = ConfigFromSchema<typeof StudyCaseClassificationViewSchema>;
