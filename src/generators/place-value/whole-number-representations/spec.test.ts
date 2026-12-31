import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {WholeNumberRepresentationsGenerator} from './generator.ts';
import {spec} from './spec.ts';

it('resolves the inclusive million range as a mathematical sum and place-value task', () => {
    const generator = new WholeNumberRepresentationsGenerator();
    const result = generateWithLabels(generator, [Scope.NumbersSmaller1000000]);
    expect(result?.data.representations[1].sumOperands).toEqual([999_999, 1]);
    expect(spec.generalLabels).toEqual(expect.arrayContaining([
        Area.PlaceValue, Area.Sum, Scope.NumbersWithZero, Scope.TwoOperands,
        Scope.SingleDigitSmallestOperand, Scope.MultipleDigitLargestOperand
    ]));
});
