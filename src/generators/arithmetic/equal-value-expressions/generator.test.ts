import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isEqualValueExpressionProblem} from '../../../types/problem-guards/equal-value-expression.ts';
import {commonValues} from './domain.ts';
import {EqualValueExpressionsGenerator} from './generator.ts';

const generator = new EqualValueExpressionsGenerator();

it('draws and replays all reviewed common values with both kinds of original calculation', () => {
    const values = new Set<number>();
    const operations = new Set<string>();
    for (let seed = 0; seed < 200; seed++) {
        setSeed(seed);
        const first = generator.generate({});
        setSeed(seed);
        expect(generator.generate({})).toEqual(first);
        expect(isEqualValueExpressionProblem(first.data)).toBe(true);
        values.add(first.data.terms[0].value);
        operations.add(first.data.terms[0].operation);
    }
    expect(values).toEqual(new Set(commonValues));
    expect(operations).toEqual(new Set(['addition', 'subtraction']));
});
