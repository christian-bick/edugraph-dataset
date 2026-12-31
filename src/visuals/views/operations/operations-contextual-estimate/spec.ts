import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const estimateAbilities = [
    Ability.TextualReception, Ability.ProcedureApplicability, Ability.ProcedureComposition, Ability.ProcedureExecution
];

export const spec: ViewSpec = {
    viewId: 'operations-contextual-estimate',
    generalLabels: [Scope.ArabicNumerals, ...estimateAbilities],
    compatibility: [requireTargetLabels('round-both-inputs-and-make-an-estimate-based-decision', estimateAbilities)]
};

export const OperationsContextualEstimateViewSchema = {} as const;
export type OperationsContextualEstimateViewConfig = ConfigFromSchema<typeof OperationsContextualEstimateViewSchema>;
