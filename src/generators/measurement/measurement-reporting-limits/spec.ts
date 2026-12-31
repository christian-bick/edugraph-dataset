import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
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
    ] as const)],
    // Uniform readings within each unit. A common denominator of 2 × 11 × 23 preserves equal unit mass.
    range: [[Scope.NumbersSmaller5, Scope.NumbersSmaller10, Scope.NumbersSmaller20, Scope.NumbersSmaller100],
        selectWeightedLabelSetMap([
            [[Scope.NumbersSmaller5], 5, 4 * 23], [[Scope.NumbersSmaller10], 10, 5 * 23],
            [[Scope.NumbersSmaller20], 20, 2 * 23 + 8 * 11], [[Scope.NumbersSmaller100], 100, 15 * 11]
        ])]
} as const;
export type MeasurementReportingLimitsGeneratorConfig = ConfigFromSchema<typeof MeasurementReportingLimitsGeneratorSchema>;
