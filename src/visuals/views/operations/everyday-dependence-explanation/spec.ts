import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.Interpretation, Ability.TextualArticulation];

export const spec: ViewSpec = {
    viewId: 'everyday-dependence-explanation',
    generalLabels: [Scope.ArabicNumerals, Scope.VerbalAlgebraicRepresentation, ...abilities],
    compatibility: [
        requireTargetLabels('everyday-dependence-explanation', [Area.NumericFunction, Scope.VerbalAlgebraicRepresentation, ...abilities])
    ]
};

export const EverydayDependenceExplanationViewSchema = {} as const;
export type EverydayDependenceExplanationViewConfig = ConfigFromSchema<typeof EverydayDependenceExplanationViewSchema>;
