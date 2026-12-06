import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const table = [Scope.TabularAlgebraicRepresentation];
const graph = [Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem];

export const spec: ViewSpec = {
    viewId: 'proportional-relationship-classification',
    generalLabels: [Ability.ConceptClassification],
    compatibility: [requireTargetLabels('classify-proportionality', [Area.ProportionIdentification])]
};

export const ProportionalRelationshipClassificationViewSchema = {
    representation: [[...table, ...graph], selectExactLabelSetMap([[table, 'table'], [graph, 'graph']] as const), [table, graph]]
} as const;
export type ProportionalRelationshipClassificationViewConfig = ConfigFromSchema<
    typeof ProportionalRelationshipClassificationViewSchema
>;
