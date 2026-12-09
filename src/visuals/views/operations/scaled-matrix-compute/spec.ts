import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'scaled-matrix-compute', generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('scaled-matrix-compute-task', [Area.ScalarMatrixMultiplication, Ability.ProcedureExecution])]};
export const ScaledMatrixComputeViewSchema = {} as const;
export type ScaledMatrixComputeViewConfig = ConfigFromSchema<typeof ScaledMatrixComputeViewSchema>;
