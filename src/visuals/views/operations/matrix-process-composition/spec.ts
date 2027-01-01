import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const generalLabels = [Area.MatrixNotation, Ability.TextualReception, Ability.Formalization, Ability.ResultInterpretation];
export const spec: ViewSpec = {
    viewId: 'matrix-process-composition',
    generalLabels,
    compatibility: [requireTargetLabels('matrix-process-composition', [
        Area.AlgebraicModeling, Area.RowColumnProduct, Area.MatrixConformability, ...generalLabels
    ])]
};
export const MatrixProcessCompositionViewSchema = {} as const;
export type MatrixProcessCompositionViewConfig = ConfigFromSchema<typeof MatrixProcessCompositionViewSchema>;
