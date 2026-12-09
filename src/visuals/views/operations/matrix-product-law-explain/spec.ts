import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'matrix-product-law-explain', generalLabels: [Ability.ProcedureUnderstanding],
    compatibility: [requireTargetLabels('matrix-product-law-explain-task', [Area.MatrixOperationIdentities, Ability.ProcedureUnderstanding])]};
export const MatrixProductLawExplainViewSchema = {} as const;
export type MatrixProductLawExplainViewConfig = ConfigFromSchema<typeof MatrixProductLawExplainViewSchema>;
