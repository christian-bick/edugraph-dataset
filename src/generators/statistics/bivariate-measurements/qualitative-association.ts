import {random} from '../../../lib/random.ts';
import type {QualitativeBivariateMeasurementProblem} from '../../../types/grade-08-functions-statistics.ts';

const integer = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));

export function drawQualitativeAssociation(): QualitativeBivariateMeasurementProblem {
    const horizontalShift = integer(0, 3);
    const verticalShift = integer(2, 8);
    const slope = integer(2, 3);
    const intercept = verticalShift + 4;
    const trend = [0, 1, -1, 0, 1, -1, 0].map((residual, index) => {
        const x = horizontalShift + index + 1;
        return {x, y: slope * x + intercept + residual};
    });
    const outlierX = horizontalShift + integer(2, 5);
    const outlier = {x: outlierX, y: slope * outlierX + intercept + 12};
    const curve = Array.from({length: 8}, (_, index) =>
        ({x: horizontalShift + index + 1, y: verticalShift + 6 + (8 - index) ** 2 / 4}));
    const groupShape = [0, 3, 1, 2, 0];
    const cluster = (shift: number) => groupShape.map((rise, index) => ({
        x: horizontalShift + shift + Math.floor(index / 2),
        y: verticalShift + 9 + rise
    }));
    const first = cluster(1), second = cluster(7);
    return {
        kind: 'bivariate-measurements',
        profile: 'qualitative-association',
        input: {name: 'Study time per week', unit: 'h'},
        output: {name: 'Quiz score', unit: 'points'},
        cases: [
            {kind: 'positive-linear', points: [...trend, outlier], outlier, slope, intercept},
            {kind: 'decreasing-curved', points: curve},
            {kind: 'two-clusters', points: [...first, ...second], first, second}
        ]
    };
}
