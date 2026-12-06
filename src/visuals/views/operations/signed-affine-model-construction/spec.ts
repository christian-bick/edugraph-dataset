import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'signed-affine-model-construction',
    generalLabels: [Scope.ArabicNumerals, Ability.TextualReception, Ability.Formalization],
    compatibility: [requireTargetLabels('signed-affine-model-construction-task', [
        Area.AffineExpressionDependence, Area.AlgebraicModeling, Area.IndependentVariable, Area.DependentVariable,
        Ability.TextualReception, Ability.Formalization
    ])]
};
export const SignedAffineModelConstructionViewSchema = {} as const;
export type SignedAffineModelConstructionViewConfig = ConfigFromSchema<typeof SignedAffineModelConstructionViewSchema>;
