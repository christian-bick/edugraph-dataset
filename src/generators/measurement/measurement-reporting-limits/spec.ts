import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'measurement-reporting-limits',
    generalLabels: [Area.NumericApproximation, Area.DecimalPrecision, Scope.Base10,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero]
};
export const MeasurementReportingLimitsGeneratorSchema = {
    readingPlaces: [[Scope.HundredthDecimals, Scope.ThousandthDecimals], selectExactLabelMap([
        [Scope.HundredthDecimals, 2], [Scope.ThousandthDecimals, 3]
    ] as const)]
} as const;
export type MeasurementReportingLimitsGeneratorConfig = ConfigFromSchema<typeof MeasurementReportingLimitsGeneratorSchema>;
