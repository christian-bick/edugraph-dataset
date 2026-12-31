import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const table = [Scope.TabularAlgebraicRepresentation];
const graph = [Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem];
const framedGraph = [...graph, Scope.SingleFrameOfReference];

export const spec: ViewSpec = {
    viewId: 'proportional-relationship-classification',
    generalLabels: [Ability.ConceptClassification],
    compatibility: [requireTargetLabels('classify-proportionality', [Area.ProportionIdentification]), {
        id: 'classification-graph-reference',
        description: 'The arithmetic graph uses one coordinate system. The affine-function projection is outside frame coverage.',
        dependencies: [{scope: 'generator', label: Area.NumericFunction},
            {scope: 'view', label: Scope.CartesianCoordinateSystem}, {scope: 'view', label: Scope.SingleFrameOfReference}],
        predicate: labels => labels.exact('view', Scope.SingleFrameOfReference) ===
            (labels.exact('view', Scope.CartesianCoordinateSystem) && !labels.exact('generator', Area.NumericFunction))
    }]
};

export const ProportionalRelationshipClassificationViewSchema = {
    representation: [[...table, ...framedGraph],
        selectExactLabelSetMap([[table, 'table'], [graph, 'graph'], [framedGraph, 'graph']] as const),
        [table, graph, framedGraph]]
} as const;
export type ProportionalRelationshipClassificationViewConfig = ConfigFromSchema<
    typeof ProportionalRelationshipClassificationViewSchema
>;
