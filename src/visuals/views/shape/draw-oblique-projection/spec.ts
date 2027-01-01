import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.ObliqueDrawing, Ability.SpatialGeneration, Ability.VisualArticulation];
export const spec: ViewSpec = {
    viewId: 'draw-oblique-projection',
    generalLabels: claims,
    compatibility: [requireTargetLabels('draw-oblique-projection', [Scope.ThreeDimensional, ...claims])]
};
export const DrawObliqueProjectionViewSchema = {} as const;
export type DrawObliqueProjectionViewConfig = ConfigFromSchema<typeof DrawObliqueProjectionViewSchema>;
