import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'linear-system-intersection-explanation',
    generalLabels: [Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Ability.Interpretation, Ability.VisualReception],
    compatibility: [
        requireTargetLabels('linear-system-intersection-explanation-task', [Area.RelationSatisfaction, Area.IntersectionRelation]),
        {
            id: 'linear-system-intersection-explanation-profile',
            dependencies: [{scope: 'generator', label: Area.RelationSatisfaction}],
            predicate: labels => labels.exact('generator', Area.RelationSatisfaction)
        }
    ]
};
export const LinearSystemIntersectionExplanationViewSchema = {} as const;
export type LinearSystemIntersectionExplanationViewConfig = ConfigFromSchema<typeof LinearSystemIntersectionExplanationViewSchema>;
