import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {ContextualRoundingEstimatesGenerator} from './generator.ts';

const generator = new ContextualRoundingEstimatesGenerator();

it.each([
    [Area.Addition, 'addition', [Scope.NumbersSmaller1000]],
    [Area.Subtraction, 'subtraction', [Scope.NumbersSmaller1000]],
    [Area.Multiplication, 'multiplication', [Scope.NumbersSmaller100000]],
    [Area.Division, 'division', [Scope.NumbersSmaller1000, Scope.IntegerDividend, Scope.IntegerDivisor,
        Scope.ThreeDigitDividend, Scope.ThreeDigitDivisor]]
] as const)('resolves the exact arithmetic estimate profile for %s', (area, operation, labels) => {
    const draw = generateWithLabels(generator, [area, ...labels]);
    expect(draw?.data.operation).toBe(operation);
    expect(draw?.labels).toEqual([area, ...labels]);
});
