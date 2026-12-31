import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {DividendPartitioningGenerator} from './generator.ts';
import {spec} from './spec.ts';

it('resolves exact division of a three-digit dividend into divisible parts', () => {
    const result = generateWithLabels(new DividendPartitioningGenerator(), [Scope.NumbersSmaller1000]);
    const data = result!.data;
    expect(data.dividend).toBe(data.quotient * data.divisor);
    expect(spec.generalLabels).toEqual(expect.arrayContaining([
        Area.DivisionDividendPartitioning, Scope.ThreeDigitDividend, Scope.SingleDigitDivisor,
        Scope.IntegerDivisor, Scope.IntegerDividend
    ]));
});
