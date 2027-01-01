import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'spreadsheet-root-iteration';
const actions = [Scope.Spreadsheet, Ability.Formalization, Ability.ProcedureExecution];
export const spec: ViewSpec = {
    viewId,
    generalLabels: [...actions, Scope.ArabicNumerals],
    compatibility: [
        requireTargetLabels(viewId, [Area.Root, Area.Iteration, Area.NumericApproximation, ...actions]),
        {id: 'root-bisection',
            dependencies: [{scope: 'generator', label: Area.Root}],
            predicate: context => context.exact('generator', Area.Root)}
    ]
};
export const SpreadsheetRootIterationViewSchema = {} as const;
export type SpreadsheetRootIterationViewConfig = ConfigFromSchema<typeof SpreadsheetRootIterationViewSchema>;
