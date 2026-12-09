import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'function-intersection-explanation',
    generalLabels: [Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Ability.VisualReception, Ability.DeductiveReasoning],
    compatibility: [requireTargetLabels('explain-function-intersections', [Area.NumericFunction, Area.IntersectionRelation, Ability.DeductiveReasoning])]
};
export const FunctionIntersectionExplanationViewSchema = {} as const;
export type FunctionIntersectionExplanationViewConfig = ConfigFromSchema<typeof FunctionIntersectionExplanationViewSchema>;
