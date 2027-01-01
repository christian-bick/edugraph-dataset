import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'power-root-method-review';
const abilities = [Ability.CorrectnessEvaluation, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId,
    generalLabels: [...abilities, Scope.ArabicNumerals],
    compatibility: [requireTargetLabels(viewId, [Area.Iteration, ...abilities])]
};
export const PowerRootMethodReviewViewSchema = {} as const;
export type PowerRootMethodReviewViewConfig = ConfigFromSchema<typeof PowerRootMethodReviewViewSchema>;
