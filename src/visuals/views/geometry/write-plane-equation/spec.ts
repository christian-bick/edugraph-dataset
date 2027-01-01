import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const forms = [Area.PlaneParametrization, Area.NormalVectorEquation];
export const spec: ViewSpec = {viewId: 'write-plane-equation', generalLabels: [Ability.Formalization],
    compatibility: [requireTargetLabels('formalize-a-plane-from-its-givens', [Scope.ThreeDimensional, Ability.Formalization]),
        {id: 'requested-plane-form', dependencies: forms.map(label => ({scope: 'target' as const, label})),
            predicate: labels => forms.some(label => labels.exact('target', label))}]};
export const WritePlaneEquationViewSchema = {} as const;
export type WritePlaneEquationViewConfig = ConfigFromSchema<typeof WritePlaneEquationViewSchema>;
