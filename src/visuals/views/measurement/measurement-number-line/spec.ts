import {Ability, Scope} from 'edugraph-ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';
import {suppliedNumberLinePositioning} from '../../../helpers/supplied-number-line.ts';

export const spec: ViewSpec = {
    viewId: 'measurement-number-line',
    generalLabels: [Scope.Numberline, Scope.SingleFrameOfReference, Scope.ArabicNumerals, Scope.Base10, Ability.VisualArticulation],
    compatibility: [suppliedNumberLinePositioning('supplied-measurement-line', [
        Scope.MeterScale, Scope.HourIntervals, Scope.LiquidVolumes, Scope.LiterScale, Scope.KilogramScale, Scope.Dollar
    ])]
};

export const MeasurementNumberLineViewSchema = {} as const;

export type MeasurementNumberLineViewConfig = ConfigFromSchema<
    typeof MeasurementNumberLineViewSchema
>;
