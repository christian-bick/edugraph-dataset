import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'matrix-product-compute',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('matrix-product-compute', [Area.RowColumnProduct, Ability.ProcedureExecution])]
};
export const MatrixProductComputeViewSchema = {} as const;
export type MatrixProductComputeViewConfig = ConfigFromSchema<typeof MatrixProductComputeViewSchema>;
