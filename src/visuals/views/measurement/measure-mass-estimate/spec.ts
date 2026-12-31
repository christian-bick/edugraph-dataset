import {fillsRectangle} from '../../../helpers/number-array.ts';
import {referenceLayout} from './reference-layout.ts';
import {Ability, Scope} from 'edugraph-ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec<typeof MeasureMassEstimateViewSchema, 'measure-mass-estimate'> = {
    viewId: 'measure-mass-estimate',
    formsNumberArray: data => {
        const {groups, columns} = referenceLayout(data);
        return fillsRectangle(groups.length, columns);
    },
    generalLabels: [Scope.ArabicNumerals, Scope.Base10, Scope.VisualNumbers, Ability.ProcedureExecution]
};

export const MeasureMassEstimateViewSchema = {} as const;
export type MeasureMassEstimateViewConfig = ConfigFromSchema<typeof MeasureMassEstimateViewSchema>;
