import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'algebra-arithmetic-method-comparison',
    generalLabels: [Ability.ProcedureUnderstanding],
    compatibility: [requireTargetLabels('compare-order-of-two-step-methods', [Area.ArithmeticEvaluation, Scope.MultiStep, Ability.ProcedureUnderstanding])]
};

export const AlgebraArithmeticMethodComparisonViewSchema = {} as const;
export type AlgebraArithmeticMethodComparisonViewConfig = ConfigFromSchema<typeof AlgebraArithmeticMethodComparisonViewSchema>;
