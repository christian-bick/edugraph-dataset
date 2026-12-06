import {decimalNumeral} from '../../../types/problem-guards/coordinate.ts';
import type {ExactNumericValue} from '../../../types/problems.ts';

/** Use finite decimal notation only when it represents the supplied value exactly. */
export function rationalCalculationValueText(value: ExactNumericValue): string {
    const denominator = BigInt(value.denominator);
    for (let scale = 0, power = 1n; scale <= 15; scale++, power *= 10n) {
        const scaled = BigInt(value.numerator) * power;
        if (scaled % denominator !== 0n) continue;
        const coefficient = Number(scaled / denominator);
        if (Number.isSafeInteger(coefficient)) return decimalNumeral(coefficient, scale).replace('-', '−');
        break;
    }
    return `${value.numerator}/${value.denominator}`.replace('-', '−');
}
