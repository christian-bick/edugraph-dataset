import {expect, it} from 'vitest';
import type {ContextualRoundingProblem} from '../problems.ts';
import {contextualEstimateEvidence, contextualEstimateOptions, contextualRoundingOptions, isContextualRoundingEstimateProblem,
    isContextualRoundingProblem, roundContextualQuantity} from './contextual-rounding.ts';

const precision: ContextualRoundingProblem = {kind: 'contextual-rounding', quantity: 237, tolerance: 4, unitsPerWhole: 1, places: [10, 100]};
const premise = {
    kind: 'contextual-rounding-estimate', operation: 'addition', operands: [237, 171], tolerance: 3, places: [10, 100], threshold: 405
} as const;
const estimate = {...premise, evidence: contextualEstimateEvidence(premise)!};

it('rounds nearest with ties upward, including fixed-point decimal quantities', () => {
    expect(roundContextualQuantity(244, 10)).toBe(240);
    expect(roundContextualQuantity(245, 10)).toBe(250);
    const fixedPoint = {...precision, quantity: 125, tolerance: 5, unitsPerWhole: 100 as const, places: [1, 10] as const};
    expect(isContextualRoundingProblem(fixedPoint)).toBe(true);
    expect(contextualRoundingOptions(fixedPoint)).toEqual([
        {place: 1, roundedQuantity: 125, error: 0, adequate: true},
        {place: 10, roundedQuantity: 130, error: 5, adequate: true}
    ]);
});

it('computes both errors and selects the coarsest jointly adequate place', () => {
    expect(contextualRoundingOptions(precision)).toEqual([
        {place: 10, roundedQuantity: 240, error: 3, adequate: true},
        {place: 100, roundedQuantity: 200, error: 37, adequate: false}
    ]);
    expect(isContextualRoundingEstimateProblem(estimate)).toBe(true);
    expect(contextualEstimateOptions(estimate)).toEqual([
        {place: 10, roundedOperands: [240, 170], errors: [3, 1], adequate: true},
        {place: 100, roundedOperands: [200, 200], errors: [37, 29], adequate: false}
    ]);
    expect(estimate.evidence.coarsest).toEqual({place: 10, estimate: 410, meetsThreshold: true});
    expect(contextualEstimateEvidence({...premise, threshold: 411})?.coarsest.meetsThreshold).toBe(false);
    expect(contextualEstimateEvidence({...premise, tolerance: 2})).toBeUndefined();
});

it.each([
    null, {}, {...precision, kind: 'other'}, {...precision, quantity: 0}, {...precision, tolerance: 1},
    {...precision, unitsPerWhole: 40}, {...precision, unitsPerWhole: '100'}, {...precision, places: [10]},
    {...precision, places: [, 100]}, {...precision, places: [2, 100]}, {...precision, places: [100, 10]},
    {...precision, places: [100, 100]}, {...precision, quantity: Number.MAX_SAFE_INTEGER, places: [10, 100]}
])('rejects invalid scalar rounding evidence %#', value => {
    expect(isContextualRoundingProblem(value)).toBe(false);
});

it.each([
    null, {}, premise, {...estimate, kind: 'other'}, {...estimate, operation: 'power'}, {...estimate, places: [1, 10]},
    {...estimate, operands: [237, ]}, {...estimate, operands: [237, 0]}, {...estimate, tolerance: 0}, {...estimate, threshold: -1},
    {...estimate, tolerance: 2}, {...estimate, threshold: 410}, {...estimate, operation: 'division'},
    {...estimate, operands: [23, 45], tolerance: 5}, {...estimate, operation: 'division', operands: [672, 168], tolerance: 2},
    {...estimate, evidence: {...estimate.evidence, options: [...estimate.evidence.options].reverse()}},
    {...estimate, evidence: {...estimate.evidence, coarsest: {...estimate.evidence.coarsest, meetsThreshold: false}}}
])('rejects invalid or decision-changing estimates %#', value => {
    expect(isContextualRoundingEstimateProblem(value)).toBe(false);
});
