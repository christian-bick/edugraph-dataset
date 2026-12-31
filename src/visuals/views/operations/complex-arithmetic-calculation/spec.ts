import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'complex-arithmetic-calculation',
    generalLabels: [Scope.ArabicNumerals, Scope.Base10, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('complex-arithmetic-calculation', [Area.CommutativeLaw, Scope.ComplexNumbers, Ability.ProcedureExecution])]
};
export const ComplexArithmeticCalculationViewSchema = {} as const;
export type ComplexArithmeticCalculationViewConfig = ConfigFromSchema<typeof ComplexArithmeticCalculationViewSchema>;
