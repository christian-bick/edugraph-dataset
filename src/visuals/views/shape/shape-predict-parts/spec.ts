import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'shape-predict-parts',
    generalLabels: [Scope.VisualGeometry, Ability.SpatialImagination],
    compatibility: [requireTargetLabels('shape-predict-parts', [Area.ShapeDecomposition, Scope.TwoDimensional, Ability.SpatialImagination])]
};

export const ShapePredictPartsViewSchema = {} as const;
export type ShapePredictPartsViewConfig = ConfigFromSchema<typeof ShapePredictPartsViewSchema>;
