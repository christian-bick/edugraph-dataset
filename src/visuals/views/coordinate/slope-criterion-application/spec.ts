import {Ability} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'slope-criterion-application',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('apply-a-slope-criterion', [Ability.ProcedureExecution])]
};
export const SlopeCriterionApplicationViewSchema = {} as const;
export type SlopeCriterionApplicationViewConfig = ConfigFromSchema<typeof SlopeCriterionApplicationViewSchema>;
