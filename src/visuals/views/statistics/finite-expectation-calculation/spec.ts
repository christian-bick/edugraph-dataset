import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'finite-expectation-calculation',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('finite-expectation-calculation', [
        Area.ExpectedValue, Ability.ProcedureExecution
    ])]
};
export const FiniteExpectationCalculationViewSchema = {} as const;
export type FiniteExpectationCalculationViewConfig = ConfigFromSchema<typeof FiniteExpectationCalculationViewSchema>;
