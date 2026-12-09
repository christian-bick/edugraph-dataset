import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'scaled-vector-components',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('scaled-vector-components', [Area.ScalarVectorMultiplication, Ability.ProcedureExecution, Area.VectorComponents])]
};
export const ScaledVectorComponentsViewSchema = {} as const;
export type ScaledVectorComponentsViewConfig = ConfigFromSchema<typeof ScaledVectorComponentsViewSchema>;
