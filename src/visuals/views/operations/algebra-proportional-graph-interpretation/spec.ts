import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'algebra-proportional-graph-interpretation',
    generalLabels: [
        Area.OrderedCoordinatePair, Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem,
        Ability.Interpretation, Ability.TextualArticulation
    ],
    compatibility: [
        requireTargetLabels('interpret-contextual-proportional-graph-points', [
            Area.DirectProportionalDependence, Area.OrderedCoordinatePair, Ability.TextualArticulation
        ]),
        {
            id: 'interpret-exact-direct-proportion-witnesses',
            dependencies: [{scope: 'generator', label: Area.DirectProportionalDependence}],
            predicate: labels => labels.exact('generator', Area.DirectProportionalDependence)
        }
    ]
};

export const AlgebraProportionalGraphInterpretationViewSchema = {} as const;
export type AlgebraProportionalGraphInterpretationViewConfig = ConfigFromSchema<typeof AlgebraProportionalGraphInterpretationViewSchema>;
