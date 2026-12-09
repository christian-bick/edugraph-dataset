import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {rejectTargetLabels, requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const sources = [
    [[Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem], 'graph'],
    [[Area.OrderedCoordinatePair, Scope.TabularAlgebraicRepresentation], 'table'],
    [[Scope.TabularAlgebraicRepresentation], 'table'],
    [[Area.OrderedCoordinatePair], 'pairs'],
    [[Scope.VerbalAlgebraicRepresentation], 'words']
] as const;
const labels = sources.map(([variant]) => variant);

export const spec: ViewSpec = {
    viewId: 'growth-rule-construction',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.Formalization],
    compatibility: [
        requireTargetLabels('symbolic-growth-rule', [Scope.SymbolicAlgebraicRepresentation, Ability.Formalization]),
        rejectTargetLabels('standalone-growth-law', [Area.AlgebraicExpression, Area.RecursiveSequence, Area.FiniteGeometricSum])
    ]
};
export const GrowthRuleConstructionViewSchema = {
    source: [[...new Set(labels.flat())], selectExactLabelSetMap(sources), labels]
} as const;
export type GrowthRuleConstructionViewConfig = ConfigFromSchema<typeof GrowthRuleConstructionViewSchema>;
