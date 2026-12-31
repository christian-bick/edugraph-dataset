import {countingArray} from '../../../helpers/counting-helpers.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';
import {Ability, Scope} from 'edugraph-ts';
import { ConfigFromSchema } from '../../../../types/schema.ts';

export const spec: ViewSpec<typeof CountingObjectsOneToOneViewSchema, 'counting-objects-one-to-one'> = {
    viewId: 'counting-objects-one-to-one',
    formsNumberArray: ({numObjects}, {arrangement}) => countingArray(numObjects, arrangement),
    generalLabels: [
        Scope.VisualNumbers,
        Scope.ArabicNumerals,
        Scope.Base10,
        Scope.NumbersWithoutZero,
        Ability.ProcedureExecution
    ],
};


export const CountingObjectsOneToOneViewSchema = {
    arrangement: [Scope.LinearArrangement, Scope.CircularArrangement, Scope.ScatteredArrangement]
} as const;

export type CountingObjectsOneToOneViewConfig = ConfigFromSchema<typeof CountingObjectsOneToOneViewSchema>;
