import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'scaled-vector-magnitude',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('scaled-vector-magnitude', [Area.ScalarVectorMultiplication, Ability.ProcedureExecution, Area.VectorMagnitude])]
};
export const ScaledVectorMagnitudeViewSchema = {} as const;
export type ScaledVectorMagnitudeViewConfig = ConfigFromSchema<typeof ScaledVectorMagnitudeViewSchema>;
