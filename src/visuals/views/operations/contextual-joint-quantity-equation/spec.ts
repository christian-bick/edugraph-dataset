import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'contextual-joint-quantity-equation',
    generalLabels: [Area.AlgebraicModeling, Ability.TextualReception, Ability.Formalization],
    compatibility: [requireTargetLabels('write-joint-contextual-equation', [
        Area.VaryingVariable, Area.AffineExpressionDependence, Area.Equation, Ability.TextualReception, Ability.Formalization
    ])]
};
export const ContextualJointQuantityEquationViewSchema = {} as const;
export type ContextualJointQuantityEquationViewConfig = ConfigFromSchema<typeof ContextualJointQuantityEquationViewSchema>;
