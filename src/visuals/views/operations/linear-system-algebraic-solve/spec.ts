import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'linear-system-algebraic-solve',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution],
    compatibility: [
        requireTargetLabels('linear-system-algebraic-solve-task', [Area.SystemOfEquations, Area.SystemSolving]),
        {
            id: 'linear-system-algebraic-solve-profile',
            dependencies: [{scope: 'generator', label: Area.SystemSubstitution}, {scope: 'generator', label: Area.SystemElimination}],
            predicate: labels => [Area.SystemSubstitution, Area.SystemElimination].some(label => labels.exact('generator', label))
        }
    ]
};
export const LinearSystemAlgebraicSolveViewSchema = {} as const;
export type LinearSystemAlgebraicSolveViewConfig = ConfigFromSchema<typeof LinearSystemAlgebraicSolveViewSchema>;
