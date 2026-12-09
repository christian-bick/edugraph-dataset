import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'matrix-data-update', generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('matrix-data-update-task', [Area.MatrixStructure, Area.MatrixNotation, Ability.ProcedureExecution])]};
export const MatrixDataUpdateViewSchema = {} as const;
export type MatrixDataUpdateViewConfig = ConfigFromSchema<typeof MatrixDataUpdateViewSchema>;
