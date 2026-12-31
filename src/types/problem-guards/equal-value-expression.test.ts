import {expect, it} from 'vitest';
import {equalValueExpressions} from '../../generators/arithmetic/equal-value-expressions/domain.ts';
import {getEqualValueSubstitution, isEqualValueExpressionProblem} from './equal-value-expression.ts';

const valid = equalValueExpressions(33);
const [original, replacement] = valid.terms;

it('uses a regrouping-free replacement and preserves the entire result', () => {
    expect(isEqualValueExpressionProblem(valid)).toBe(true);
    expect(isEqualValueExpressionProblem(equalValueExpressions(41))).toBe(true);
    const steps = getEqualValueSubstitution(valid);
    expect(steps.original.left).toEqual({kind: 'group', expression: original, value: 33});
    expect(steps.replacement.left).toEqual({kind: 'group', expression: replacement, value: 33});
    expect(steps.regrouped).toMatchObject({
        left: {kind: 'number', value: 30},
        right: {kind: 'group', value: 20, expression: {kind: 'operation', operation: 'addition',
            left: {value: 3}, right: {value: 17}, value: 20}}
    });
    expect(Object.values(steps).map(term => term.value)).toEqual([50, 50, 50]);
});

it.each([
    null, {}, {...valid, kind: 'different'}, {...valid, terms: []}, {...valid, terms: [original, ]},
    {...valid, addend: 0}, {...valid, addend: 18, result: 51}, {...valid, result: 51},
    {...valid, terms: [replacement, replacement]}, {...valid, terms: [original, {...replacement, value: 35}]},
    {...valid, terms: [{...original, left: {kind: 'number', value: 0}}, replacement]},
    {...valid, terms: [original, {kind: 'number', value: 33}]},
    {...valid, terms: [{...original, operation: 'division'}, replacement]},
    {...valid, terms: [original, {...replacement, operation: 'subtraction', left: {kind: 'number', value: 36}}]},
    {...valid, terms: [original, {...replacement, left: {kind: 'number', value: 27}, right: {kind: 'number', value: 6}}]}
])('rejects malformed or contradictory equal-term evidence %#', value => {
    expect(isEqualValueExpressionProblem(value)).toBe(false);
});
