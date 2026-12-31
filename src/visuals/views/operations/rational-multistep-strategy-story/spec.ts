import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'rational-multistep-strategy-story',
    generalLabels: [Ability.ProcedureIdentification, Ability.ProcedureExecution, Ability.TextualReception, Scope.ArabicNumerals, Scope.Base10],
    compatibility: [requireTargetLabels('multistep-rational-property-story', [
        Area.ArithmeticEvaluation, Scope.MultiStep, Ability.TextualReception
    ])]
};

export const RationalMultistepStrategyStoryViewSchema = {} as const;
export type RationalMultistepStrategyStoryViewConfig = ConfigFromSchema<typeof RationalMultistepStrategyStoryViewSchema>;
