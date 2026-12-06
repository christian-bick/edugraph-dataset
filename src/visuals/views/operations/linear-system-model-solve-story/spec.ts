import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'linear-system-model-solve-story',
    generalLabels: [Ability.Formalization, Ability.ProcedureExecution, Ability.TextualReception],
    compatibility: [
        requireTargetLabels('linear-system-model-solve-story-task', [Area.AlgebraicModeling, Area.SystemSolving, Ability.TextualReception]),
        {
            id: 'linear-system-model-solve-story-profile',
            dependencies: [{scope: 'generator', label: Area.AlgebraicModeling}],
            predicate: labels => labels.exact('generator', Area.AlgebraicModeling)
        }
    ]
};
export const LinearSystemModelSolveStoryViewSchema = {} as const;
export type LinearSystemModelSolveStoryViewConfig = ConfigFromSchema<typeof LinearSystemModelSolveStoryViewSchema>;
