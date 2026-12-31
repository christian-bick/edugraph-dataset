import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'operations-scaled-facts',
    generalLabels: [Scope.ArabicNumerals, Ability.AnalogicalReasoning, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('operations-scaled-facts', [Area.PlaceValue, Scope.NumbersSmaller1000000,
        Ability.AnalogicalReasoning, Ability.ProcedureExecution])]
};

export const OperationsScaledFactsViewSchema = {} as const;
export type OperationsScaledFactsViewConfig = ConfigFromSchema<typeof OperationsScaledFactsViewSchema>;
