import {Ability, Area, Scope} from 'edugraph-ts';
import {rejectTargetLabels, requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'power-root-method-steps';
const abilities = [Ability.ProcedureExecution];
export const spec: ViewSpec = {
    viewId,
    generalLabels: [...abilities, Scope.ArabicNumerals],
    compatibility: [requireTargetLabels(viewId, [Area.Iteration, ...abilities]),
        rejectTargetLabels('paper-iteration', [Scope.Spreadsheet])]
};
export const PowerRootMethodStepsViewSchema = {} as const;
export type PowerRootMethodStepsViewConfig = ConfigFromSchema<typeof PowerRootMethodStepsViewSchema>;
