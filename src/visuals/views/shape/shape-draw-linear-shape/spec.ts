import {Ability, Area, Scope} from 'edugraph-ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {measuredDrawingCompatibility, measuredShapeDrawingSchema} from '../measured-shape-drawing-schema.ts';

export const spec: ViewSpec = {
    viewId: 'shape-draw-linear-shape',
    compatibility: [measuredDrawingCompatibility('linear')],
    generalLabels: [Area.LinearShapeDrawing, Ability.VisualArticulation]
};

export const ShapeDrawLinearShapeViewSchema = measuredShapeDrawingSchema(Scope.Protractor);

export type ShapeDrawLinearShapeViewConfig = ConfigFromSchema<typeof ShapeDrawLinearShapeViewSchema>;
