import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'equation-solution-count-reduction',
    generalLabels: [Ability.ProcedureExecution, Ability.ConceptClassification],
    compatibility: [
        requireTargetLabels('equation-solution-count-reduction-task', [Area.SolutionSet, Area.ConstraintTransformationLogic]),
        {
            id: 'equation-solution-count-reduction-profile',
            dependencies: [{scope: 'generator', label: Area.ConstraintTransformationLogic}],
            predicate: labels => labels.exact('generator', Area.ConstraintTransformationLogic)
        }
    ]
};
export const EquationSolutionCountReductionViewSchema = {} as const;
export type EquationSolutionCountReductionViewConfig = ConfigFromSchema<typeof EquationSolutionCountReductionViewSchema>;
