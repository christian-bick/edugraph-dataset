import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'linked-percentage-sheet',
    generalLabels: [Scope.Spreadsheet, Scope.ArabicNumerals, Scope.Base10,
        Ability.Formalization, Ability.ProcedureExecution, Ability.TextualReception],
    compatibility: [
        requireTargetLabels('build-linked-percentage-formulas', [
            Area.PercentageRateApplication, Area.ProportionalScaling, Scope.MultiStep, Scope.Spreadsheet,
            Ability.Formalization, Ability.ProcedureExecution, Ability.TextualReception
        ]),
        {
            id: 'apply-percentage-rate-in-each-stage',
            dependencies: [{scope: 'generator', label: Area.PercentageRateApplication}],
            predicate: labels => labels.exact('generator', Area.PercentageRateApplication)
        }
    ]
};

export const LinkedPercentageSheetViewSchema = {} as const;
export type LinkedPercentageSheetViewConfig = ConfigFromSchema<typeof LinkedPercentageSheetViewSchema>;
