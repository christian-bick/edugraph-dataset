import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {rejectTargetLabels, requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const sources = [
    [[Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem], 'graph'],
    [[Area.OrderedCoordinatePair, Scope.TabularAlgebraicRepresentation], 'pair-table'],
    [[Scope.TabularAlgebraicRepresentation], 'table'],
    [[Area.OrderedCoordinatePair], 'pairs'],
    [[Scope.VerbalAlgebraicRepresentation], 'words']
] as const;
const labels = sources.map(([variant]) => variant);
const modelFamilies = [Area.NumericFunction, Area.ArithmeticSequence, Area.GeometricSequence];

export const spec: ViewSpec = {
    viewId: 'growth-rule-construction',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.Formalization],
    compatibility: [
        requireTargetLabels('symbolic-growth-rule', [Scope.SymbolicAlgebraicRepresentation, Ability.Formalization]),
        rejectTargetLabels('standalone-growth-law', [Area.AlgebraicExpression, Area.RecursiveSequence, Area.FiniteGeometricSum]),
        {
            id: 'target-requests-growth-function-or-sequence',
            dependencies: modelFamilies.map(label => ({scope: 'target' as const, label})),
            predicate: context => modelFamilies.some(label => context.exact('target', label))
        }
    ]
};
export const GrowthRuleConstructionViewSchema = {
    source: [[...new Set(labels.flat())], selectExactLabelSetMap(sources), labels]
} as const;
export type GrowthRuleConstructionViewConfig = ConfigFromSchema<typeof GrowthRuleConstructionViewSchema>;
