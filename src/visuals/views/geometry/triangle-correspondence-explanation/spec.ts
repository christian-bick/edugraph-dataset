import {Ability} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const labels = [Ability.DeductiveReasoning, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'triangle-correspondence-explanation',
    generalLabels: labels,
    compatibility: [requireTargetLabels('triangle-correspondence-explanation', labels)]
};
export const TriangleCorrespondenceExplanationViewSchema = {} as const;
export type TriangleCorrespondenceExplanationViewConfig = ConfigFromSchema<
    typeof TriangleCorrespondenceExplanationViewSchema
>;
