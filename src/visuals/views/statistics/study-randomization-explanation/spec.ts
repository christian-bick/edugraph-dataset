import {Ability} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'study-randomization-explanation',
    generalLabels: [Ability.ProcedureUnderstanding],
    compatibility: [requireTargetLabels('explain-study-design', [Ability.ProcedureUnderstanding])]
};
export const StudyRandomizationExplanationViewSchema = {} as const;
export type StudyRandomizationExplanationViewConfig = ConfigFromSchema<typeof StudyRandomizationExplanationViewSchema>;
