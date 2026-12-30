import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'fractional-unit-rate-computation',
    generalLabels: [Ability.ProcedureExecution, Scope.ArabicNumerals, Scope.Base10],
    compatibility: [requireTargetLabels('fractional-unit-rate-task', [
        Area.RatioEquivalence, Scope.FractionDividend, Scope.FractionDivisor
    ])]
};

export const FractionalUnitRateComputationViewSchema = {} as const;
export type FractionalUnitRateComputationViewConfig = ConfigFromSchema<typeof FractionalUnitRateComputationViewSchema>;
