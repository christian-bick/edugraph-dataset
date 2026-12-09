import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'matrix-data-encode', generalLabels: [Ability.Formalization],
    compatibility: [requireTargetLabels('matrix-data-encode-task', [Area.MatrixStructure, Area.MatrixNotation, Ability.Formalization])]};
export const MatrixDataEncodeViewSchema = {} as const;
export type MatrixDataEncodeViewConfig = ConfigFromSchema<typeof MatrixDataEncodeViewSchema>;
