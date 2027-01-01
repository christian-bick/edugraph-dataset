import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const generalLabels = [Area.MatrixNotation, Ability.TextualReception, Ability.Formalization, Ability.ResultInterpretation];
export const spec: ViewSpec = {
    viewId: 'matrix-process-reversal',
    generalLabels,
    compatibility: [requireTargetLabels('matrix-process-reversal', [
        Area.AlgebraicModeling, Area.RowColumnProduct, Area.MatrixInverse, ...generalLabels
    ])]
};
export const MatrixProcessReversalViewSchema = {} as const;
export type MatrixProcessReversalViewConfig = ConfigFromSchema<typeof MatrixProcessReversalViewSchema>;
