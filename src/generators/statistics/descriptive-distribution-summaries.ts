import type {DistributionSummaryGroup} from '../../types/descriptive-distribution-problems.ts';
import {num} from '../../types/problem-guards/numerical-data-core.ts';
import {summarizeNumericalRecords} from './numerical-data-core-helpers.ts';

export function summarizeDistribution(values: readonly number[]): DistributionSummaryGroup {
    const summary = summarizeNumericalRecords(values.map((value, i) => ({
        id: `value-${i}`, unitId: `unit-${i}`, value: num(value), occasionId: 'measurement'
    })));
    const mean = summary.mean.numerator / summary.mean.denominator;
    const squaredDeviations = values.reduce((sum, value) => sum + (value - mean) ** 2, 0);
    return {
        values: [...values].sort((a, b) => a - b),
        mean,
        standardDeviation: Math.sqrt(squaredDeviations / values.length),
        median: summary.median.value.numerator / summary.median.value.denominator,
        iqr: summary.iqr.numerator / summary.iqr.denominator
    };
}
