import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'operations-multiplication-standard-algorithm-explanation',
    generalLabels: [Scope.ArabicNumerals, Ability.ProcedureUnderstanding, Ability.TextualArticulation],
    compatibility: [requireTargetLabels('explain-written-multiplication', [Ability.TextualArticulation])]
};

export const OperationsMultiplicationStandardAlgorithmExplanationViewSchema = {} as const;
export type OperationsMultiplicationStandardAlgorithmExplanationViewConfig = ConfigFromSchema<
    typeof OperationsMultiplicationStandardAlgorithmExplanationViewSchema
>;
