import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'scale-drawing-reproduction',
    generalLabels: [Ability.VisualArticulation],
    compatibility: [requireTargetLabels('reproduce-scale-drawing', [
        Area.SimilarityRelation, Area.ProportionalScaling, Area.ShapeResizingConservation, Ability.VisualArticulation
    ])]
};

export const ScaleDrawingReproductionViewSchema = {} as const;
export type ScaleDrawingReproductionViewConfig = ConfigFromSchema<typeof ScaleDrawingReproductionViewSchema>;
