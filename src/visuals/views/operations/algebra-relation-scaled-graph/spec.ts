import {Ability, Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Area.OrderedCoordinatePair, Scope.CartesianCoordinateSystem,
    Scope.GraphicalAlgebraicRepresentation, Scope.StepMagnitude, Ability.VisualArticulation];

const families = [Area.QuadraticExpressionDependence, Area.RationalExpressionDependence,
    Area.ExponentialExpressionDependence];

export const spec: ViewSpec = {
    viewId: 'algebra-relation-scaled-graph',
    generalLabels: claims,
    compatibility: [requireTargetLabels('algebra-relation-scaled-graph', [Area.Equation, Scope.TwoVariables, ...claims]), {
        id: 'preserve-relation-family',
        dependencies: families.flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: labels => families.every(label => labels.exact('target', label) === labels.exact('generator', label))
    }]
};
export const AlgebraRelationScaledGraphViewSchema = {
    affine: [[Area.LineGraphing], hasLabel(Area.LineGraphing)]
} as const;
export type AlgebraRelationScaledGraphViewConfig = ConfigFromSchema<typeof AlgebraRelationScaledGraphViewSchema>;
