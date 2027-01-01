import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.SymbolicAlgebraicRepresentation, Scope.VerbalAlgebraicRepresentation,
    Ability.Formalization, Ability.TextualReception];
export const spec: ViewSpec = {
    viewId: 'grouped-quantity-product', generalLabels: claims,
    compatibility: [requireTargetLabels('grouped-quantity-product-for-garden-plots', [Area.AlgebraicExpression,
        Area.QuadraticExpressionDependence, Area.AlgebraicModeling, Area.Subexpression, ...claims])]
};
export const GroupedQuantityProductViewSchema = {} as const;
export type GroupedQuantityProductViewConfig = ConfigFromSchema<typeof GroupedQuantityProductViewSchema>;
