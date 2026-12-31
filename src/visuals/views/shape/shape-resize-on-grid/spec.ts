import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const construction = [Scope.VisualGeometry, Ability.SpatialGeneration, Ability.VisualArticulation];

export const spec: ViewSpec = {
    viewId: 'shape-resize-on-grid',
    generalLabels: [Scope.ArabicNumerals, ...construction],
    compatibility: [requireTargetLabels('draw-a-proportionally-resized-outline', [
        Area.ShapeResizingConservation, Area.ProportionalScaling, ...construction
    ])]
};

export const ShapeResizeOnGridViewSchema = {} as const;
export type ShapeResizeOnGridViewConfig = ConfigFromSchema<typeof ShapeResizeOnGridViewSchema>;
