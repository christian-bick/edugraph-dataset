import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const models = [
    Area.QuadraticExpressionDependence, Area.RationalExpressionDependence,
    Area.ExponentialExpressionDependence
];
export const spec: ViewSpec = {
    viewId: 'contextual-quantity-equation',
    generalLabels: [Scope.ArabicNumerals, Ability.TextualReception, Ability.Formalization],
    compatibility: [
        requireTargetLabels('write-contextual-quantity-equation', [
            Area.AlgebraicModeling, Area.Equation, Ability.TextualReception, Ability.Formalization
        ]),
        {
            id: 'preserve-described-equation-family',
            dependencies: models.flatMap(label => [
                {scope: 'target' as const, label}, {scope: 'generator' as const, label}
            ]),
            predicate: context => models.some(label => context.exact('target', label) && context.exact('generator', label))
        }
    ]
};
export const ContextualQuantityEquationViewSchema = {} as const;
export type ContextualQuantityEquationViewConfig = ConfigFromSchema<typeof ContextualQuantityEquationViewSchema>;
