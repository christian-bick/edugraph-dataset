import {describe, expect, it} from 'vitest';
import type {MultiplicativeComparisonProblem} from '../../../types/problems.ts';
import {
    presentMultiplicativeComparison,
    validateMultiplicativeComparison
} from './multiplicative-comparison-presentation.ts';

const comparison: MultiplicativeComparisonProblem = {
    referenceQuantity: 4,
    scaleFactor: 3,
    comparedQuantity: 12,
    operation: 'multiplication'
};

describe('multiplicative comparison presentation', () => {
    it('validates the neutral multiplicative relation', () => {
        expect(() => validateMultiplicativeComparison('test-view', comparison)).not.toThrow();
        expect(() => validateMultiplicativeComparison('test-view', {
            ...comparison,
            comparedQuantity: 13
        })).toThrow(/do not form/);
    });

    it('derives each unknown-role projection from one relation', () => {
        expect(presentMultiplicativeComparison(comparison)).toMatchObject({
            answer: 12,
            givenEquation: '4 × 3 = ?',
            solutionEquation: '4 × 3 = 12'
        });
        const division = {...comparison, operation: 'division'} as const;
        expect(presentMultiplicativeComparison({...division, divisorRole: 'scale-factor'})).toMatchObject({
            answer: 4,
            givenEquation: '12 ÷ 3 = ?',
            solutionEquation: '12 ÷ 3 = 4'
        });
        expect(presentMultiplicativeComparison({...division, divisorRole: 'reference'})).toMatchObject({
            answer: 3,
            givenEquation: '12 ÷ 4 = ?',
            solutionEquation: '12 ÷ 4 = 3'
        });
        expect(() => validateMultiplicativeComparison('test', division as MultiplicativeComparisonProblem))
            .toThrow(/divisor role/);
    });
});
