import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {FractionArithmeticGeneratorSchema, fractionArithmeticProfiles} from './spec.ts';

it('keeps the order and unequal weights of the two ways to make a whole from thirds', () => {
    const profile = fractionArithmeticProfiles.find(({labels, value}) =>
        value.task === 'fraction-operation' && value.range.max === 5 &&
        [Area.Addition, Scope.ThirdFractions, Scope.IntegerNumbers].every(label => labels.includes(label)))!;

    expect(FractionArithmeticGeneratorSchema.numberProfile[1](profile.labels)).toBe(profile.value);
    expect(profile.mass).toBeCloseTo(1 / 4, 14);
    expect(profile.value.candidates).toMatchObject([
        {data: {first: {numerator: 1}, second: {numerator: 2}}, weight: expect.closeTo(1 / 12, 14)},
        {data: {first: {numerator: 2}, second: {numerator: 1}}, weight: expect.closeTo(1 / 6, 14)}
    ]);
});
