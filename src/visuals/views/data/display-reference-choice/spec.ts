import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'display-reference-choice',
    generalLabels: [Ability.Evaluation],
    compatibility: [requireTargetLabels('choose-display-reference', [Area.DisplayReferenceValue, Ability.Evaluation])]
};

export const DisplayReferenceChoiceViewSchema = {} as const;
export type DisplayReferenceChoiceViewConfig = ConfigFromSchema<typeof DisplayReferenceChoiceViewSchema>;
