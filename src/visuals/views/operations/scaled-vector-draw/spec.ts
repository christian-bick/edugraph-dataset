import {Ability, Area} from 'edugraph-ts';
import {rejectTargetLabels, requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'scaled-vector-draw',
    generalLabels: [Ability.VisualArticulation],
    compatibility: [requireTargetLabels('scaled-vector-draw', [Area.ScalarVectorMultiplication, Ability.VisualArticulation]),
        rejectTargetLabels('draw-scalar-product', [Area.VectorComponents, Area.VectorMagnitude, Area.VectorDirection])]
};
export const ScaledVectorDrawViewSchema = {} as const;
export type ScaledVectorDrawViewConfig = ConfigFromSchema<typeof ScaledVectorDrawViewSchema>;
