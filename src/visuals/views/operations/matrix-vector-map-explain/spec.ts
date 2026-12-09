import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'matrix-vector-map-explain',
    generalLabels: [Ability.Interpretation],
    compatibility: [requireTargetLabels('matrix-vector-map-explain', [Area.MatrixRepresentationOfLinearMap, Ability.Interpretation])]
};
export const MatrixVectorMapExplainViewSchema = {} as const;
export type MatrixVectorMapExplainViewConfig = ConfigFromSchema<typeof MatrixVectorMapExplainViewSchema>;
