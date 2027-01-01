import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'linear-system-method-choice';
const abilities = [Ability.ProcedureApplicability, Ability.TextualArticulation];
const prescribedMethods = [Area.SystemSubstitution, Area.SystemElimination, Area.AlgebraicModeling, Area.NumericSubstitution];
export const spec: ViewSpec = {
    viewId,
    generalLabels: abilities,
    compatibility: [
        requireTargetLabels(viewId, [Area.LinearSystemSolutionSet, Area.SystemOfEquations, Area.SystemSolving, ...abilities]),
        {id: 'complete-system-method-comparison',
            dependencies: [Area.SystemSolving, ...prescribedMethods].map(label => ({scope: 'generator' as const, label})),
            predicate: context => context.exact('generator', Area.SystemSolving)
                && prescribedMethods.every(label => !context.exact('generator', label))}
    ]
};
export const LinearSystemMethodChoiceViewSchema = {} as const;
export type LinearSystemMethodChoiceViewConfig = ConfigFromSchema<typeof LinearSystemMethodChoiceViewSchema>;
