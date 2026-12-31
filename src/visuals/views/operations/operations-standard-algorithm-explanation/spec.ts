import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'operations-standard-algorithm-explanation',
    generalLabels: [Scope.ArabicNumerals, Ability.ProcedureUnderstanding, Ability.TextualArticulation],
    compatibility: [requireTargetLabels('written-algorithm-explanation', [Ability.TextualArticulation])]
};

export const OperationsStandardAlgorithmExplanationViewSchema = {} as const;
export type OperationsStandardAlgorithmExplanationViewConfig = ConfigFromSchema<typeof OperationsStandardAlgorithmExplanationViewSchema>;
