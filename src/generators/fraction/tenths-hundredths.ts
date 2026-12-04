import type {DecimalFractionValue} from '../../types/problems.ts';

export const toDecimalFraction = <Denominator extends 10 | 100>(
    numerator: number,
    denominator: Denominator
): DecimalFractionValue & {denominator: Denominator} => ({
    numerator,
    denominator
});
