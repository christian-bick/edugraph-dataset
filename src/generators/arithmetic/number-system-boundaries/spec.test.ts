import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import generator from './generator.ts';
import {spec} from './spec.ts';

it.each([
    [[Area.Subtraction, Scope.IntegerNumbers, Scope.NumbersWithNegatives], 'subtraction'],
    [[Area.Division, Scope.RationalNumbers, Scope.IntegerDividend, Scope.IntegerDivisor, Scope.FractionQuotient], 'division']
] as const)('resolves %s to the declared number-system boundary', (labels, operation) => {
    const stub = generateWithLabels(generator, [...spec.generalLabels, ...labels], spec);
    expect(stub?.data.operation).toBe(operation);
    expect(new Set(stub?.labels)).toEqual(new Set(labels));
});
