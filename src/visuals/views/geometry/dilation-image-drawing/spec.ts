import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {coordinateTriangleEvidence} from '../coordinate-image-policy.ts';

const claims = [Area.ShapePlotting, Scope.CartesianCoordinateSystem, Ability.SpatialGeneration, Ability.VisualArticulation];

export const spec: ViewSpec = {
    viewId: 'dilation-image-drawing',
    generalLabels: claims,
    compatibility: [requireTargetLabels('draw-a-dilation-image', [Area.Dilation, ...claims]), coordinateTriangleEvidence]
};

export const DilationImageDrawingViewSchema = {} as const;
export type DilationImageDrawingViewConfig = ConfigFromSchema<typeof DilationImageDrawingViewSchema>;
