import {Ability, Area, Scope} from 'edugraph-ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {measuredDrawingCompatibility, measuredShapeDrawingSchema} from '../measured-shape-drawing-schema.ts';

export const spec: ViewSpec = {
    viewId: 'shape-draw-circular-shape',
    compatibility: [measuredDrawingCompatibility('circular')],
    generalLabels: [Area.CircularShapeDrawing, Ability.VisualArticulation]
};

export const ShapeDrawCircularShapeViewSchema = measuredShapeDrawingSchema(Scope.Compass);

export type ShapeDrawCircularShapeViewConfig = ConfigFromSchema<typeof ShapeDrawCircularShapeViewSchema>;
