import type {CoordinateLocationTag, FormattedSignedRationalLocation, RationalCoordinateAxes, RationalCoordinateAxis,
    RationalCoordinatePoint, SignedRational, SignedRationalNotation} from '../problems.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isSignedRationalAxis, matchesAxisTick} from './signed-rational-axis.ts';
import {isRecord as record, isSafeInteger as integer, isTrimmedNonemptyString} from './values.ts';

export const isValidDecimalScale = (scale: unknown): scale is number => integer(scale) && scale >= 0 && scale <= 15;

export function decimalNumeral(coefficient: number, scale: number): string {
    if (scale === 0) return String(coefficient);
    const digits = String(Math.abs(coefficient)).padStart(scale + 1, '0');
    return `${coefficient < 0 ? '-' : ''}${digits.slice(0, -scale)}.${digits.slice(-scale)}`;
}

/** A supplied form is checked for exact equivalence without reducing away its original notation. */
export function isCoordinateNotation(value: SignedRational, notation: unknown): notation is SignedRationalNotation {
    if (!isCanonicalSignedRational(value) || !record(notation)) return false;
    if (notation.kind === 'integer') return value.denominator === 1 && notation.numeral === String(value.numerator);
    if (notation.kind === 'fraction') return integer(notation.numerator) && integer(notation.denominator) && notation.denominator > 0
        && BigInt(notation.numerator) * BigInt(value.denominator) === BigInt(value.numerator) * BigInt(notation.denominator);
    return notation.kind === 'decimal' && integer(notation.coefficient) && isValidDecimalScale(notation.scale)
        && notation.numeral === decimalNumeral(notation.coefficient, notation.scale)
        && BigInt(notation.coefficient) * BigInt(value.denominator) === BigInt(value.numerator) * 10n ** BigInt(notation.scale);
}

/** Validate the generic axis, including unequal or nonsymmetric frames and endpoint zero. */
export function isRationalCoordinateAxis(value: unknown): value is RationalCoordinateAxis {
    if (!isSignedRationalAxis(value)) return false;
    const {tickNotations, stepNotation} = value as typeof value & Record<string, unknown>;
    return Array.isArray(tickNotations) && tickNotations.length === value.ticks.length
        && isCoordinateNotation(value.step, stepNotation)
        && Array.from(tickNotations).every((notation, index) => isCoordinateNotation(value.ticks[index]!, notation));
}

export const isRationalCoordinateAxes = (value: unknown): value is RationalCoordinateAxes => record(value)
    && isRationalCoordinateAxis(value.x) && isRationalCoordinateAxis(value.y);

export function coordinateLocationTag(x: number, y: number): CoordinateLocationTag {
    if (x === 0) return y === 0 ? 'origin' : 'y-axis';
    if (y === 0) return 'x-axis';
    return x > 0 ? y > 0 ? 'quadrant-I' : 'quadrant-IV' : y > 0 ? 'quadrant-II' : 'quadrant-III';
}

export function isCoordinateLocation(value: unknown, axis: RationalCoordinateAxis): value is FormattedSignedRationalLocation {
    return isRationalCoordinateAxis(axis) && matchesAxisTick(value, axis)
        && 'notation' in value && isCoordinateNotation(value.value, value.notation);
}

export function isRationalCoordinatePoint(value: unknown, axes: RationalCoordinateAxes): value is RationalCoordinatePoint {
    return isRationalCoordinateAxes(axes) && record(value) && isTrimmedNonemptyString(value.id)
        && isCoordinateLocation(value.x, axes.x) && isCoordinateLocation(value.y, axes.y) && value.locationTag === coordinateLocationTag(value.x.sign, value.y.sign);
}
