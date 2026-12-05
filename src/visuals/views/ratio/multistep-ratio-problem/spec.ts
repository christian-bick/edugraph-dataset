import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'multistep-ratio-problem',
    generalLabels: [Ability.TextualReception, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('multistep-ratio-story', [Area.RatioEquivalence, Scope.MultiStep, Ability.TextualReception])]
};

export const MultistepRatioProblemViewSchema = {} as const;
export type MultistepRatioProblemViewConfig = ConfigFromSchema<typeof MultistepRatioProblemViewSchema>;
