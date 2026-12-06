import type {ScientificValue} from '../../types/scientific-notation-problems.ts';

/** Shift an exact decimal coefficient in base ten without introducing binary rounding digits. */
export function writeScaledDecimal(coefficient: number, exponent: number): string {
    const [whole, fraction = ''] = String(coefficient).split('.');
    const digits = whole! + fraction;
    const point = whole!.length + exponent;
    if (point <= 0) return '0.' + '0'.repeat(-point) + digits;
    const shifted = point >= digits.length ? digits.padEnd(point, '0') : digits.slice(0, point) + '.' + digits.slice(point);
    return shifted.replace(/^0+(?=\d)/, '');
}

export function scientificValue(coefficient: number, exponent: number): ScientificValue {
    if (!Number.isFinite(coefficient) || coefficient <= 0 || !Number.isInteger(exponent)) {
        throw new RangeError('Scientific values in these profiles require a positive finite coefficient and an integer exponent.');
    }
    const decimal = writeScaledDecimal(coefficient, exponent);
    let normalizedCoefficient = coefficient;
    let normalizedExponent = exponent;
    while (normalizedCoefficient >= 10) {
        normalizedCoefficient /= 10;
        normalizedExponent++;
    }
    while (normalizedCoefficient < 1) {
        normalizedCoefficient *= 10;
        normalizedExponent--;
    }
    return {coefficient: Number(normalizedCoefficient.toPrecision(10)), exponent: normalizedExponent, decimal};
}
