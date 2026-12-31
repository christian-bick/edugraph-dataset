import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.TextualReception, Ability.ResultInterpretation, Ability.TextualArticulation];

export const spec: ViewSpec = {
    viewId: 'operations-story-step-meaning',
    generalLabels: [Scope.ArabicNumerals, ...abilities],
    compatibility: [requireTargetLabels('operations-story-step-meaning', abilities)]
};

export const OperationsStoryStepMeaningViewSchema = {} as const;
export type OperationsStoryStepMeaningViewConfig = ConfigFromSchema<typeof OperationsStoryStepMeaningViewSchema>;
