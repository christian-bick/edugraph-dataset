import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'multistep-percent-problem',
    generalLabels: [Ability.TextualReception, Ability.ProcedureExecution, Scope.ArabicNumerals, Scope.Base10],
    compatibility: [requireTargetLabels('multistep-percent-story', [Area.ProportionalScaling, Scope.MultiStep, Ability.TextualReception])]
};

export const MultistepPercentProblemViewSchema = {} as const;
export type MultistepPercentProblemViewConfig = ConfigFromSchema<typeof MultistepPercentProblemViewSchema>;
