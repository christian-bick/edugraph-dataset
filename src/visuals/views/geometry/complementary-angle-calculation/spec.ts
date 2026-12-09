import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'complementary-angle-calculation',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('complementary-angle-calculation', [Area.ComplementaryAngleIdentities, Ability.ProcedureExecution])]
};
export const ComplementaryAngleCalculationViewSchema = {} as const;
export type ComplementaryAngleCalculationViewConfig = ConfigFromSchema<typeof ComplementaryAngleCalculationViewSchema>;
