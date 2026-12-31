import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'shape-predict-motion',
    generalLabels: [Scope.VisualGeometry, Ability.SpatialImagination],
    compatibility: [requireTargetLabels('predict-one-plane-motion', [Scope.VisualGeometry, Ability.SpatialImagination])]
};
export const ShapePredictMotionViewSchema = {} as const;
export type ShapePredictMotionViewConfig = ConfigFromSchema<typeof ShapePredictMotionViewSchema>;
