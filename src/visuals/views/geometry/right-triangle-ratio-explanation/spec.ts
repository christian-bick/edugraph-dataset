import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'right-triangle-ratio-explanation',
    generalLabels: [Ability.DeductiveReasoning, Ability.TextualArticulation],
    compatibility: [requireTargetLabels('right-triangle-ratio-explanation', [Area.RightTriangle, Ability.DeductiveReasoning, Ability.TextualArticulation])]
};
export const RightTriangleRatioExplanationViewSchema = {} as const;
export type RightTriangleRatioExplanationViewConfig = ConfigFromSchema<typeof RightTriangleRatioExplanationViewSchema>;
