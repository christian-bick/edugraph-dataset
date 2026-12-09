import {Ability, Area} from 'edugraph-ts';
import {rejectTargetLabels, requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.ProcedureIdentification,Ability.ProcedureExecution];
export const spec: ViewSpec = {
    viewId: 'selection-count-problem', generalLabels: abilities,
    compatibility: [requireTargetLabels('selection-count-problem', abilities ),
        rejectTargetLabels('selection-count-asks-for-a-count',[Area.ClassicalProbability])]
};
export const SelectionCountProblemViewSchema = {} as const;
export type SelectionCountProblemViewConfig = ConfigFromSchema<typeof SelectionCountProblemViewSchema>;
