import {Ability, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../../lib/resolvers.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'measurement-precision-choice',
    generalLabels: [Ability.CorrectnessEvaluation, Scope.ArabicNumerals]
};
export const MeasurementPrecisionChoiceViewSchema = {
    source: [[Scope.ObservedMeasurement, Scope.ProvidedMeasurement], selectExactLabelMap([
        [Scope.ObservedMeasurement, 'instrument'], [Scope.ProvidedMeasurement, 'record']
    ] as const)]
} as const;
export type MeasurementPrecisionChoiceViewConfig = ConfigFromSchema<typeof MeasurementPrecisionChoiceViewSchema>;
