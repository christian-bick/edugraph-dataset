import type {ApproximateMeasurementStoryProblem} from '../../../types/problems.ts';

type EstimateCase = Omit<ApproximateMeasurementStoryProblem, 'kind' | 'unit' | 'operation'>;
type Operation = ApproximateMeasurementStoryProblem['operation'];

const roundingErrorBound = 10;

function estimateCases(operation: Operation): EstimateCase[] {
    const cases: EstimateCase[] = [];
    for (const left of [37, 42, 46, 53, 58, 64, 76, 83, 91]) for (const right of [12, 18, 23, 27, 34, 41, 57]) {
        const measured = [left, right] as const;
        const rounded = [Math.round(left / 10) * 10, Math.round(right / 10) * 10] as const;
        const estimate = operation === 'addition' ? rounded[0] + rounded[1] : rounded[0] - rounded[1];
        if (estimate < 20 || estimate > 90) continue;
        for (const offset of [-17, -7, 0, 6, 18, 24]) {
            const proposed = estimate + offset;
            if (proposed <= 100) cases.push({measured, rounded, estimate, roundingErrorBound, proposed});
        }
    }
    return cases;
}

export const approximateMeasurementCases = {
    addition: estimateCases('addition'), subtraction: estimateCases('subtraction')
} as const satisfies Record<Operation, readonly EstimateCase[]>;
