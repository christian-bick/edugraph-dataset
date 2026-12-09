import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const originBundle = [Area.AlgebraicModeling, Area.IndependentVariable, Area.DependentVariable] as const;
const proportionalPresentation = [Area.ProportionExpression, Scope.SymbolicAlgebraicRepresentation] as const;
const nonlinearFamilies = [Area.QuadraticExpressionDependence, Area.RationalExpressionDependence] as const;
const presentations = [[[], 'quantitative-model'], [proportionalPresentation, 'proportional-model']] as const;
export const spec: ViewSpec = {
    viewId: 'algebra-dependent-equation-model',
    generalLabels: [Scope.ArabicNumerals, Ability.TextualReception, Ability.Formalization],
    compatibility: [{
        id: 'dependent-equation-established-law',
        dependencies: [
            {scope: 'target', label: Area.AlgebraicModeling},
            {scope: 'target', label: Area.DirectProportionalDependence},
            {scope: 'target', label: Area.ProportionExpression},
            {scope: 'view', label: Area.ProportionExpression},
            {scope: 'generator', label: Area.DirectProportionalDependence},
            ...nonlinearFamilies.flatMap(label => [{scope: 'generator' as const, label}, {scope: 'target' as const, label}]),
            ...originBundle.map(label => ({scope: 'generator' as const, label}))
        ],
        predicate: labels => labels.exact('view', Area.ProportionExpression)
            ? labels.has('target', Area.DirectProportionalDependence) && labels.has('target', Area.ProportionExpression)
                && labels.exact('generator', Area.DirectProportionalDependence)
            : labels.has('target', Area.AlgebraicModeling) && originBundle.every(label => labels.has('generator', label))
                && nonlinearFamilies.every(label => !labels.exact('generator', label) || labels.exact('target', label))
    }]
};
export const AlgebraDependentEquationModelViewSchema = {
    presentation: [proportionalPresentation, selectExactLabelSetMap(presentations), [[]]]
} as const;
export type AlgebraDependentEquationModelViewConfig = ConfigFromSchema<typeof AlgebraDependentEquationModelViewSchema>;
