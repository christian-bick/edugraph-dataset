import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'algebra-contextual-expression-rewrite',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Scope.VerbalAlgebraicRepresentation,
        Ability.ProcedureExecution, Ability.TextualReception],
    compatibility: [requireTargetLabels('rewrite-an-adjustment-in-context', [
        Area.AlgebraicEquivalence, Area.AlgebraicExpression, Scope.SymbolicAlgebraicRepresentation,
        Scope.VerbalAlgebraicRepresentation, Ability.ProcedureExecution, Ability.TextualReception
    ])]
};

export const AlgebraContextualExpressionRewriteViewSchema = {} as const;
export type AlgebraContextualExpressionRewriteViewConfig = ConfigFromSchema<typeof AlgebraContextualExpressionRewriteViewSchema>;
