import {Ability, Scope} from 'edugraph-ts';
import {ViewSpec} from '../../../../types/view-spec.ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';

export const spec: ViewSpec = {
    viewId: 'measure-length-difference',
    generalLabels: [Ability.ProcedureExecution, Scope.BarModel, Scope.ArabicNumerals, Scope.Base10]
};

export const MeasureLengthDifferenceViewSchema = {} as const;
export type MeasureLengthDifferenceViewConfig = ConfigFromSchema<typeof MeasureLengthDifferenceViewSchema>;
