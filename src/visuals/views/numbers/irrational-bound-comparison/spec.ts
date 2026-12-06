import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'irrational-bound-comparison',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('irrational-bound-comparison', [Area.NumericApproximation, Area.NumericInequality, Scope.IrrationalNumbers, Ability.ProcedureExecution])]
};

export const IrrationalBoundComparisonViewSchema = {} as const;
export type IrrationalBoundComparisonViewConfig = ConfigFromSchema<typeof IrrationalBoundComparisonViewSchema>;
