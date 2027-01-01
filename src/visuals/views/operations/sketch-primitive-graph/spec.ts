import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'sketch-primitive-graph';
const presentation = [Ability.VisualArticulation, Ability.VisualReception,
    Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation];

export const spec: ViewSpec = {
    viewId,
    generalLabels: presentation,
    compatibility: [requireTargetLabels(viewId, [Area.DerivativeFunction, Area.Antidifferentiation, ...presentation])]
};
export const SketchPrimitiveGraphViewSchema = {} as const;
export type SketchPrimitiveGraphViewConfig = ConfigFromSchema<typeof SketchPrimitiveGraphViewSchema>;
