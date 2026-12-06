import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'linear-system-model-solve',
    generalLabels: [Ability.Formalization, Ability.ProcedureExecution],
    compatibility: [
        requireTargetLabels('linear-system-model-solve-task', [Area.AlgebraicModeling, Area.SystemSolving]),
        {
            id: 'linear-system-model-solve-profile',
            dependencies: [{scope: 'generator', label: Area.AlgebraicModeling}],
            predicate: labels => labels.exact('generator', Area.AlgebraicModeling)
        }
    ]
};
export const LinearSystemModelSolveViewSchema = {} as const;
export type LinearSystemModelSolveViewConfig = ConfigFromSchema<typeof LinearSystemModelSolveViewSchema>;
