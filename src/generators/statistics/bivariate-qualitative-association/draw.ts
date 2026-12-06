import {random} from '../../../lib/random.ts';
import type {QualitativeBivariateMeasurementProblem} from '../../../types/functions-and-bivariate-statistics.ts';

const integer = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));

const measurementContexts = [
    {input: {name: 'Distance along the trail', unit: 'km'}, output: {name: 'Elevation', unit: 'm'}},
    {input: {name: 'Distance offshore', unit: 'km'}, output: {name: 'Water depth', unit: 'm'}},
    {input: {name: 'Distance along the garden row', unit: 'm'}, output: {name: 'Soil moisture', unit: '%'}}
] as const;

export function drawQualitativeAssociation(): QualitativeBivariateMeasurementProblem {
    const context = measurementContexts[integer(0, measurementContexts.length - 1)]!;
    const horizontalShift = integer(0, 3);
    const verticalShift = integer(2, 8);
    const slope = integer(1, 3);
    const intercept = verticalShift + 4;
    const sampleCount = integer(7, 9);
    const trend = Array.from({length: sampleCount}, (_, index) => {
        const x = horizontalShift + index + 1;
        return {x, y: slope * x + intercept + integer(-1, 1)};
    });
    const outlierX = horizontalShift + integer(2, sampleCount - 1);
    const outlier = {x: outlierX, y: slope * outlierX + intercept + integer(9, 15)};
    const bend = integer(2, 5) / 8;
    const curve = Array.from({length: sampleCount}, (_, index) =>
        ({x: horizontalShift + index + 1, y: verticalShift + 6 + (sampleCount - index) ** 2 * bend}));
    const low = verticalShift + integer(5, 9);
    const middle = low + integer(2, 4);
    const high = middle + integer(2, 4);
    // At every output level the two observations straddle the cluster center
    // symmetrically. Both clusters therefore have the same mean and zero
    // within-cluster covariance, so separation in x creates no global trend.
    const cluster = (center: number) => [low, middle, high].flatMap(y => {
        const halfWidth = integer(1, 2);
        return [{x: center - halfWidth, y}, {x: center + halfWidth, y}];
    });
    const firstCenter = horizontalShift + 3;
    const first = cluster(firstCenter), second = cluster(firstCenter + integer(8, 10));
    return {
        kind: 'bivariate-measurements',
        profile: 'qualitative-association',
        ...context,
        cases: [
            {kind: 'positive-linear', points: [...trend, outlier], outlier, slope, intercept},
            {kind: 'decreasing-curved', points: curve},
            {kind: 'two-clusters', points: [...first, ...second], first, second}
        ]
    };
}
