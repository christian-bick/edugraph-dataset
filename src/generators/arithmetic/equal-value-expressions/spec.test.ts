import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {EqualValueExpressionsGenerator} from './generator.ts';

it('declares common mathematical equality and whole-number context as generator invariants', () => {
    const generator = new EqualValueExpressionsGenerator();
    const mathematicalLabels = [Area.ArithmeticExpression, Area.NumericEquality, Scope.Base10, Scope.IntegerNumbers,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.NumbersSmaller100];
    expect(generator.spec.generalLabels).toEqual(mathematicalLabels);
    expect(generateWithLabels(generator, mathematicalLabels)?.data.kind).toBe('equal-value-expressions');
});
