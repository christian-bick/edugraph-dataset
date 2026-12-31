import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'shape-tile-model',
    generalLabels: [Scope.VisualGeometry, Ability.SpatialGeneration],
    compatibility: [requireTargetLabels('shape-tile-model', [Area.ShapeSynthesis, Scope.TwoDimensional, Ability.SpatialGeneration])]
};

export const ShapeTileModelViewSchema = {} as const;
export type ShapeTileModelViewConfig = ConfigFromSchema<typeof ShapeTileModelViewSchema>;
