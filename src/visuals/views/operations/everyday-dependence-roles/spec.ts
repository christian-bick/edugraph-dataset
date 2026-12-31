import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.ConceptClassification, Ability.TextualReception];

export const spec: ViewSpec = {
    viewId: 'everyday-dependence-roles',
    generalLabels: [Scope.ArabicNumerals, Scope.VerbalAlgebraicRepresentation, ...abilities],
    compatibility: [
        requireTargetLabels('everyday-dependence-roles', [Area.NumericFunction, Area.IndependentVariable, Area.DependentVariable, Scope.VerbalAlgebraicRepresentation, ...abilities])
    ]
};

export const EverydayDependenceRolesViewSchema = {} as const;
export type EverydayDependenceRolesViewConfig = ConfigFromSchema<typeof EverydayDependenceRolesViewSchema>;
