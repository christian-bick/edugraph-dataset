import {countingArray} from '../../../helpers/counting-helpers.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';
import {Ability, Scope} from 'edugraph-ts';
import { ConfigFromSchema } from '../../../../types/schema.ts';

export const spec: ViewSpec<typeof CountingObjectsSimpleViewSchema, 'counting-objects-simple'> = {
    viewId: 'counting-objects-simple',
    formsNumberArray: ({numObjects}, {arrangement}) => countingArray(numObjects, arrangement),
    generalLabels: [
        Scope.VisualNumbers,
        Scope.ArabicNumerals,
        Scope.Base10,
        Scope.NumbersWithoutZero,
        Ability.ProcedureExecution,
        Ability.ProcedureUnderstanding,
        Ability.TextualArticulation
    ]
};


export const CountingObjectsSimpleViewSchema = {
    arrangement: [
        Scope.LinearArrangement,
        Scope.CircularArrangement,
        Scope.ScatteredArrangement,
        Scope.BoxArrangement
    ]
} as const;

export type CountingObjectsSimpleViewConfig = ConfigFromSchema<typeof CountingObjectsSimpleViewSchema>;
