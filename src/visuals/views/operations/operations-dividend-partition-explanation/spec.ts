import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'operations-dividend-partition-explanation',
    generalLabels: [Ability.ProcedureUnderstanding, Ability.TextualArticulation, Scope.ArabicNumerals],
    compatibility: [requireTargetLabels('written-explanation', [Ability.TextualArticulation])]
};

export const OperationsDividendPartitionExplanationViewSchema = {} as const;
export type OperationsDividendPartitionExplanationViewConfig = ConfigFromSchema<typeof OperationsDividendPartitionExplanationViewSchema>;
