import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {RationalPartialCalculationsGenerator} from './generator.ts';
import {spec} from './spec.ts';

const operations = [
    [[Area.Addition], 'addition'], [[Area.Subtraction], 'subtraction'],
    [[Area.Multiplication], 'multiplication'], [[Area.Division, Scope.FractionDividend, Scope.FractionDivisor], 'division']
] as const;

it.each(operations)('maps %j only to its corresponding operation', (labels, operation) => {
    const generator = new RationalPartialCalculationsGenerator();
    expect(generateWithLabels(generator, [Area.ArithmeticEvaluation, Scope.RationalNumbers, Scope.MultiStep, ...labels])?.data.operation)
        .toBe(operation);
});

it('declares rational multistep arithmetic as its common capability', () => {
    expect(spec.generalLabels).toEqual([Area.ArithmeticEvaluation, Scope.RationalNumbers, Scope.MultiStep, Scope.TwoOperands,
        Scope.NumbersWithNegatives, Scope.NumbersWithoutZero, Scope.NumbersSmaller5]);
});
