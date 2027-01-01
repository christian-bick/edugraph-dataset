import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.ObliqueDrawing, Area.ShapeNaming, Ability.SpatialInterpretation, Ability.ConceptClassification];
export const spec: ViewSpec = {
    viewId: 'read-oblique-drawing',
    generalLabels: claims,
    compatibility: [requireTargetLabels('read-oblique-drawing', [Scope.ThreeDimensional, ...claims])]
};
export const ReadObliqueDrawingViewSchema = {} as const;
export type ReadObliqueDrawingViewConfig = ConfigFromSchema<typeof ReadObliqueDrawingViewSchema>;
