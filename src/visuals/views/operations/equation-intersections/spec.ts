import {Ability, Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const exactLineAreas = [Area.AffineExpressionDependence, Area.IntersectionRelation] as const;
export const spec: ViewSpec = {
    viewId: 'equation-intersections',
    generalLabels: [
        Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Ability.ProcedureExecution, Ability.VisualArticulation
    ],
    compatibility: [
        requireTargetLabels('plot-and-solve-by-exact-intersection', [
            ...exactLineAreas, Area.EquationSolving, Scope.GraphicalAlgebraicRepresentation, Ability.ProcedureExecution, Ability.VisualArticulation
        ]),
        {
            id: 'exact-affine-graph-intersection',
            dependencies: exactLineAreas.map(label => ({scope: 'generator', label})),
            predicate: labels => exactLineAreas.every(label => labels.exact('generator', label))
        }
    ]
};
export const EquationIntersectionsViewSchema = {
    digital: [[Scope.DigitalGraphingTool], hasLabel(Scope.DigitalGraphingTool)]
} as const;
export type EquationIntersectionsViewConfig = ConfigFromSchema<typeof EquationIntersectionsViewSchema>;
