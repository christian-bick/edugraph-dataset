import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Area.QuadraticRewriting, Scope.SymbolicAlgebraicRepresentation, Scope.VerbalAlgebraicRepresentation,
    Ability.ProcedureExecution, Ability.TextualReception];
export const spec: ViewSpec = {
    viewId: 'contextual-product-rewrite', generalLabels: claims,
    compatibility: [requireTargetLabels('contextual-product-rewrite-for-garden-plots', [Area.AlgebraicExpression,
        Area.QuadraticExpressionDependence, ...claims])]
};
export const ContextualProductRewriteViewSchema = {} as const;
export type ContextualProductRewriteViewConfig = ConfigFromSchema<typeof ContextualProductRewriteViewSchema>;
