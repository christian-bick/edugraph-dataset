import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'constant-slope-triangle-explanation',
    generalLabels: [Scope.CartesianCoordinateSystem, Ability.VisualReception, Ability.DeductiveReasoning],
    compatibility: [requireTargetLabels('constant-slope-triangle-explanation-task', [Area.Slope, Area.SimilarityRelation, Area.RightTriangle])]
};
export const ConstantSlopeTriangleExplanationViewSchema = {} as const;
export type ConstantSlopeTriangleExplanationViewConfig = ConfigFromSchema<typeof ConstantSlopeTriangleExplanationViewSchema>;
