import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'polynomial-closure-explanation',
    generalLabels: [Ability.ConceptGeneralization],
    compatibility: [requireTargetLabels('closure-of-polynomials', [Area.PolynomialExpressionDependence, Area.OperationClosure])]
};
export const PolynomialClosureExplanationViewSchema = {} as const;
export type PolynomialClosureExplanationViewConfig = ConfigFromSchema<typeof PolynomialClosureExplanationViewSchema>;
