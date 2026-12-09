import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'matrix-entrywise-compute', generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('matrix-entrywise-compute-task', [Area.EntrywiseCombination, Ability.ProcedureExecution])]};
export const MatrixEntrywiseComputeViewSchema = {} as const;
export type MatrixEntrywiseComputeViewConfig = ConfigFromSchema<typeof MatrixEntrywiseComputeViewSchema>;
