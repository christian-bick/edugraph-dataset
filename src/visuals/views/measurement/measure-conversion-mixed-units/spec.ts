import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const notation = [Scope.SingleMeasurementUnit, Scope.MultipleMeasurementUnits];
export const spec: ViewSpec = {
    viewId: 'measure-conversion-mixed-units',
    generalLabels: [Ability.ProcedureExecution, Scope.ArabicNumerals, Scope.Base10, ...notation],
    compatibility: [requireTargetLabels('convert-between-single-and-mixed-measures', [
        Ability.ProcedureExecution, Scope.DecimalNumbers, ...notation
    ])]
};
export const MeasureConversionMixedUnitsViewSchema = {} as const;
export type MeasureConversionMixedUnitsViewConfig = ConfigFromSchema<typeof MeasureConversionMixedUnitsViewSchema>;
