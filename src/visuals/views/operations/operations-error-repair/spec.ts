import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const repairAbilities = [Ability.ErrorDetection, Ability.ErrorEvaluation, Ability.ErrorResolution, Ability.TextualArticulation];

export const spec: ViewSpec = {
    viewId: 'operations-error-repair',
    generalLabels: [Scope.ArabicNumerals, ...repairAbilities],
    compatibility: [requireTargetLabels('explain-and-repair-error', repairAbilities)]
};

export const OperationsErrorRepairViewSchema = {} as const;
export type OperationsErrorRepairViewConfig = ConfigFromSchema<typeof OperationsErrorRepairViewSchema>;
