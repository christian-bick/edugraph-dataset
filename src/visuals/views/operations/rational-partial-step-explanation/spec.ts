import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const writtenReasoning = [Ability.ProcedureUnderstanding, Ability.TextualArticulation];

export const spec: ViewSpec = {
    viewId: 'rational-partial-step-explanation',
    generalLabels: [Scope.ArabicNumerals, Scope.Base10, ...writtenReasoning],
    compatibility: [
        requireTargetLabels('explain-rational-calculation-steps', [
            Area.ArithmeticEvaluation, Scope.RationalNumbers, Scope.MultiStep, ...writtenReasoning
        ])
    ]
};

export const RationalPartialStepExplanationViewSchema = {} as const;
export type RationalPartialStepExplanationViewConfig = ConfigFromSchema<typeof RationalPartialStepExplanationViewSchema>;
