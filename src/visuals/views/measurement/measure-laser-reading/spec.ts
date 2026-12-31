import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const instrument = [Scope.ObservedMeasurement, Scope.LaserRuler];

export const spec: ViewSpec = {
    viewId: 'measure-laser-reading',
    generalLabels: [Scope.ArabicNumerals, ...instrument, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('record-the-reading-of-a-laser-rangefinder', [
        Area.MeasuringLength, Scope.MeterScale, ...instrument, Ability.ProcedureExecution
    ])]
};

export const MeasureLaserReadingViewSchema = {} as const;
export type MeasureLaserReadingViewConfig = ConfigFromSchema<typeof MeasureLaserReadingViewSchema>;
