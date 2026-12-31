import {fillsRectangle} from '../../../helpers/number-array.ts';
import {Ability, Scope} from 'edugraph-ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec<typeof CountingObjectsParityViewSchema, 'counting-objects-parity'> = {
    viewId: 'counting-objects-parity',
    formsNumberArray: ({groupSize}) => fillsRectangle(groupSize, 4),
    generalLabels: [
        Scope.VisualNumbers,
        Scope.ArabicNumerals,
        Scope.Base10,
        Ability.ConceptClassification
    ]
};

export const CountingObjectsParityViewSchema = {} as const;

export type CountingObjectsParityViewConfig = ConfigFromSchema<typeof CountingObjectsParityViewSchema>;
