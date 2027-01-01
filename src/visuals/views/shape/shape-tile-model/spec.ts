import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'shape-tile-model',
    generalLabels: [Scope.VisualGeometry, Ability.SpatialGeneration],
    compatibility: [requireTargetLabels('shape-tile-model', [Area.ShapeSynthesis, Scope.TwoDimensional, Ability.SpatialGeneration])]
};

const materials = [[Scope.Patternblocks, 'pattern-blocks'], [Scope.DigitalGeometryTool, 'digital-tiles']] as const;
export const ShapeTileModelViewSchema = {
    material: [materials.map(([label]) => label), selectExactLabelMap(materials)]
} as const;
export type ShapeTileModelViewConfig = ConfigFromSchema<typeof ShapeTileModelViewSchema>;
