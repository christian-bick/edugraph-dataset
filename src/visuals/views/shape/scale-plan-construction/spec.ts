import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'scale-plan-construction',
    generalLabels: [Ability.TextualReception, Ability.VisualArticulation],
    compatibility: [requireTargetLabels('draw-rectangle-from-written-measures-and-scale', [
        Area.ProportionalScaling, Area.ShapeResizingConservation, Area.SimilarityRelation,
        Ability.TextualReception, Ability.VisualArticulation
    ])]
};

export const ScalePlanConstructionViewSchema = {} as const;
export type ScalePlanConstructionViewConfig = ConfigFromSchema<typeof ScalePlanConstructionViewSchema>;
