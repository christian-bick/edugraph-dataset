import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'practical-model-sheet',
    generalLabels: [Scope.TabularAlgebraicRepresentation, Scope.Spreadsheet, Ability.Formalization,
        Ability.TextualReception, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('build-practical-sheet-model', [Area.NumericFunction, Scope.Spreadsheet,
        Scope.TabularAlgebraicRepresentation, Ability.Formalization, Ability.TextualReception, Ability.ProcedureExecution])]
};

export const PracticalModelSheetViewSchema = {} as const;
export type PracticalModelSheetViewConfig = ConfigFromSchema<typeof PracticalModelSheetViewSchema>;
