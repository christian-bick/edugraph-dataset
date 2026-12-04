import {expect, it} from 'vitest';
import {toDecimalFraction} from './tenths-hundredths.ts';

it('retains the stated place value for equivalent decimal fractions', () => {
    expect(toDecimalFraction(5, 10)).toEqual({numerator: 5, denominator: 10});
    expect(toDecimalFraction(50, 100)).toEqual({numerator: 50, denominator: 100});
});
