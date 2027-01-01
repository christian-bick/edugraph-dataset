import {expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {arithmeticTraceResult} from '../../../types/problem-guards/arithmetic-error-trace.ts';
import {contextualEstimateEvidence, isContextualRoundingEstimateProblem} from '../../../types/problem-guards/contextual-rounding.ts';
import {estimateFrames, estimateOperations, estimatePlaces, estimateThreshold} from './domain.ts';

it.each(estimateOperations)('proves range, operand width, coarsest place and decision for each %s frame', operation => {
    const range = createCanonicalNumericRange(operation === 'multiplication' ? 100_000 : 1_000);
    for (const place of estimatePlaces) {
        const frames = estimateFrames[operation][place];
        expect(frames.length).toBeGreaterThanOrEqual(10);
        for (const frame of frames) {
            for (const meetsThreshold of [false, true]) {
                for (const gap of [1, 3]) {
                    const premise = {
                        kind: 'contextual-rounding-estimate', operation, operands: frame.operands, tolerance: frame.tolerance,
                        places: estimatePlaces, threshold: estimateThreshold(frame, meetsThreshold, gap)
                    } as const;
                    const evidence = contextualEstimateEvidence(premise)!;
                    const data = {...premise, evidence};
                    expect(isContextualRoundingEstimateProblem(data)).toBe(true);
                    const exact = arithmeticTraceResult(operation, data.operands);
                    const {coarsest: solution, options} = evidence;
                    expect(solution.place).toBe(place);
                    expect(solution.meetsThreshold).toBe(meetsThreshold);
                    expect(exact >= data.threshold).toBe(meetsThreshold);
                    const selected = options.find(option => option.place === solution.place)!;
                    expect(solution.estimate).toBe(arithmeticTraceResult(operation, selected.roundedOperands));
                    for (const operand of [...data.operands, ...selected.roundedOperands]) {
                        expect(String(operand)).toHaveLength(3);
                    }
                    const values = [...data.operands, data.tolerance, data.threshold, exact, solution.estimate,
                        ...options.flatMap(({place: candidate, roundedOperands, errors}) => [candidate, ...roundedOperands, ...errors])];
                    expect(values.every(value => Number.isSafeInteger(value) && value > 0)).toBe(true);
                    expect(hasCanonicalRangeWitness(values, range)).toBe(true);
                }
            }
        }
    }
});
