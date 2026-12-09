import {Ability} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
export const spec: ViewSpec = {
    viewId: 'matrix-special-element-explain', generalLabels: [Ability.Interpretation],
    compatibility: [requireTargetLabels('matrix-special-element-explain', [Ability.Interpretation])]
};
export const MatrixSpecialElementExplainViewSchema = {} as const;
export type MatrixSpecialElementExplainViewConfig = ConfigFromSchema<typeof MatrixSpecialElementExplainViewSchema>;
