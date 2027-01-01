import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.Spreadsheet, Ability.ProcedureExecution];
export const spec: ViewSpec = {
    viewId: 'probability-formula',
    generalLabels: claims,
    compatibility: [requireTargetLabels('calculate-a-probability-in-a-spreadsheet', claims)]
};
export const ProbabilityFormulaViewSchema = {} as const;
export type ProbabilityFormulaViewConfig = ConfigFromSchema<typeof ProbabilityFormulaViewSchema>;
