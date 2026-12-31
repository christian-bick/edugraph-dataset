import {countingArray} from '../../../helpers/counting-helpers.ts';
import { ViewSpec } from '../../../../types/view-spec.ts';
import { Ability, Scope } from 'edugraph-ts';
import { ConfigFromSchema } from '../../../../types/schema.ts';

export const spec: ViewSpec<typeof CountingObjectsCountOutViewSchema, 'counting-objects-count-out'> = {
    viewId: 'counting-objects-count-out',
    formsNumberArray: ({availableCount}, {arrangement}) => countingArray(availableCount, arrangement),
    generalLabels: [
        Scope.VisualNumbers,
        Ability.ProcedureExecution,
        Scope.ArabicNumerals,
        Scope.Base10
    ]
};


export const CountingObjectsCountOutViewSchema = {
    arrangement: [Scope.LinearArrangement, Scope.CircularArrangement, Scope.ScatteredArrangement]
} as const;

export type CountingObjectsCountOutViewConfig = ConfigFromSchema<typeof CountingObjectsCountOutViewSchema>;
