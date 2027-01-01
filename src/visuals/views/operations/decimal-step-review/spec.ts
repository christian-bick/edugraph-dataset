import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'decimal-step-review';
const abilities = [Ability.CorrectnessEvaluation, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId,
    generalLabels: abilities,
    compatibility: [requireTargetLabels(viewId, [Scope.Base10, Scope.DecimalNumbers, ...abilities])]
};
export const DecimalStepReviewViewSchema = {} as const;
export type DecimalStepReviewViewConfig = ConfigFromSchema<typeof DecimalStepReviewViewSchema>;
