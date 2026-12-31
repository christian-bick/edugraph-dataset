import {expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {getEqualValueSubstitution, isEqualValueExpressionProblem} from '../../../types/problem-guards/equal-value-expression.ts';
import type {NumericalExpressionNode} from '../../../types/problems.ts';
import {commonValues, equalValueExpressions} from './domain.ts';

function quantities(node: NumericalExpressionNode): number[] {
    if (node.kind === 'number') return [node.value];
    if (node.kind === 'group') return quantities(node.expression);
    return [node.value, ...quantities(node.left), ...quantities(node.right)];
}

it('proves distinct equal terms, an easier replacement, and exact range claims for every target number', () => {
    const range = createCanonicalNumericRange(100);
    expect(new Set(commonValues).size).toBe(28);
    for (const value of commonValues) {
        const data = equalValueExpressions(value);
        expect(isEqualValueExpressionProblem(data)).toBe(true);
        expect(data.terms[0]).not.toEqual(data.terms[1]);
        expect(data.terms.map(term => term.value)).toEqual([value, value]);
        const steps = getEqualValueSubstitution(data);
        expect(steps.regrouped.right.value % 10).toBe(0);
        const writing = data.terms.flatMap(quantities);
        const replacement = Object.values(steps).flatMap(quantities);
        for (const shown of [writing, replacement]) {
            expect(shown.every(quantity => Number.isSafeInteger(quantity) && quantity > 0)).toBe(true);
            expect(hasCanonicalRangeWitness(shown, range)).toBe(true);
        }
    }
});
