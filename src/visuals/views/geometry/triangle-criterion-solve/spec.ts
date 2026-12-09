import {Ability} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'triangle-criterion-solve',
    generalLabels: [Ability.ProcedureIdentification, Ability.ProcedureExecution],
    compatibility: [
        requireTargetLabels('triangle-criterion-solve', [Ability.ProcedureIdentification, Ability.ProcedureExecution])
    ]
};
export const TriangleCriterionSolveViewSchema = {} as const;
export type TriangleCriterionSolveViewConfig = ConfigFromSchema<typeof TriangleCriterionSolveViewSchema>;
