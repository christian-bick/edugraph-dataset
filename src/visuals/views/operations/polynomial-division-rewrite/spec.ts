import {Ability, Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'polynomial-division-rewrite',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('polynomial-division-rewrite', [Area.PolynomialDivision, Area.RationalExpressionDependence])]
};
export const PolynomialDivisionRewriteViewSchema = {
    digital: [[Scope.DigitalAlgebraTool], hasLabel(Scope.DigitalAlgebraTool)]
} as const;
export type PolynomialDivisionRewriteViewConfig = ConfigFromSchema<typeof PolynomialDivisionRewriteViewSchema>;
