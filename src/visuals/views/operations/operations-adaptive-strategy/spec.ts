import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const strategyAbilities = [Ability.ProcedureApplicability, Ability.ProcedureComposition, Ability.ProcedureExecution];

export const spec: ViewSpec = {
    viewId: 'operations-adaptive-strategy',
    generalLabels: [Scope.ArabicNumerals, ...strategyAbilities],
    compatibility: [requireTargetLabels('choose-compose-and-use-an-arithmetic-strategy', strategyAbilities)]
};

export const OperationsAdaptiveStrategyViewSchema = {} as const;
export type OperationsAdaptiveStrategyViewConfig = ConfigFromSchema<typeof OperationsAdaptiveStrategyViewSchema>;
