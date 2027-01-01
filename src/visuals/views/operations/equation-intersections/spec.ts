import {Ability, Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const families = [Area.AffineExpressionDependence, Area.QuadraticExpressionDependence];
export const spec: ViewSpec = {
    viewId: 'equation-intersections',
    generalLabels: [
        Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Ability.ProcedureExecution, Ability.VisualArticulation
    ],
    compatibility: [
        requireTargetLabels('plot-and-solve-by-exact-intersection', [
            Area.IntersectionRelation, Area.EquationSolving, Scope.GraphicalAlgebraicRepresentation, Ability.ProcedureExecution, Ability.VisualArticulation
        ]),
        {
            id: 'exact-equation-graph-intersection',
            dependencies: [{scope: 'generator', label: Area.IntersectionRelation},
                ...families.flatMap(label => [{scope: 'target' as const, label}, {scope: 'generator' as const, label}])],
            predicate: labels => labels.exact('generator', Area.IntersectionRelation)
                && families.some(label => labels.has('target', label) && labels.exact('generator', label))
        }
    ]
};
export const EquationIntersectionsViewSchema = {
    digital: [[Scope.DigitalGraphingTool], hasLabel(Scope.DigitalGraphingTool)]
} as const;
export type EquationIntersectionsViewConfig = ConfigFromSchema<typeof EquationIntersectionsViewSchema>;
