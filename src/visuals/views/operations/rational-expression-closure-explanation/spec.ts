import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'rational-expression-closure-explanation',
    generalLabels: [Ability.ConceptGeneralization],
    compatibility: [requireTargetLabels('rational-expression-closure-explanation', [Area.RationalExpressionDependence, Area.OperationClosure, Scope.RationalNumbers])]
};
export const RationalExpressionClosureExplanationViewSchema = {} as const;
export type RationalExpressionClosureExplanationViewConfig = ConfigFromSchema<typeof RationalExpressionClosureExplanationViewSchema>;
