import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'operations-written-algorithm-choice',
    generalLabels: [Scope.ArabicNumerals, Ability.ProcedureApplicability],
    compatibility: [requireTargetLabels('written-algorithm-choice', [Ability.ProcedureApplicability])]
};

export const OperationsWrittenAlgorithmChoiceViewSchema = {} as const;
export type OperationsWrittenAlgorithmChoiceViewConfig = ConfigFromSchema<typeof OperationsWrittenAlgorithmChoiceViewSchema>;
