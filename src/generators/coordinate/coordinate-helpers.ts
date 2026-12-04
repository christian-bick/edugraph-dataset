import {GeneratorValidationError} from '../../lib/errors.ts';
import {coordinateLocationTag, decimalNumeral, isCoordinateNotation, isRationalCoordinateAxes, isRationalCoordinateAxis,
    isValidDecimalScale} from '../../types/problem-guards/coordinate.ts';
import {isRecord as record, isSafeInteger as integer} from '../../types/problem-guards/values.ts';
import type {FormattedSignedRationalLocation, RationalCoordinateAxes, RationalCoordinateAxis,
    RationalCoordinatePoint, SignedRational, SignedRationalNotation} from '../../types/problems.ts';
import {absoluteSignedRational, isCanonicalSignedRational, makeSignedRational} from '../number/signed-rational-helpers.ts';

export {isCoordinateLocation, isCoordinateNotation, isRationalCoordinateAxes, isRationalCoordinateAxis,
    isRationalCoordinatePoint} from '../../types/problem-guards/coordinate.ts';

const helperId = 'rational-coordinates';

export function makeCoordinateNotation(value: SignedRational, kind: SignedRationalNotation['kind'], decimalScale = 2): SignedRationalNotation {
    if (!isCanonicalSignedRational(value)) throw new GeneratorValidationError(helperId, 'A canonical signed rational is required.');
    if (kind === 'fraction') return {kind, numerator: value.numerator, denominator: value.denominator};
    if (kind === 'integer' && value.denominator === 1) return {kind, numeral: String(value.numerator)};
    if (kind !== 'decimal' || !isValidDecimalScale(decimalScale)) throw new GeneratorValidationError(helperId, 'The selected exact numeric form is not representable.');
    const scaled = BigInt(value.numerator) * 10n ** BigInt(decimalScale);
    const denominator = BigInt(value.denominator);
    if (scaled % denominator !== 0n) throw new GeneratorValidationError(helperId, 'The selected decimal precision cannot represent this rational exactly.');
    const coefficient = Number(scaled / denominator);
    if (!Number.isSafeInteger(coefficient)) throw new GeneratorValidationError(helperId, 'The exact decimal coefficient exceeds safe integer precision.');
    return {kind, coefficient, scale: decimalScale, numeral: decimalNumeral(coefficient, decimalScale)};
}

/** A small lattice constructor; the generic validator does not impose this sampling tick budget. */
export function makeCoordinateAxis(step: SignedRational, firstTick: number, lastTick: number,
    notationKind: SignedRationalNotation['kind'], decimalScale = 2): RationalCoordinateAxis {
    if (!isCanonicalSignedRational(step) || step.numerator <= 0 || !integer(firstTick) || !integer(lastTick)
        || firstTick > 0 || lastTick < 0 || lastTick <= firstTick || lastTick - firstTick > 10
        || !Number.isSafeInteger(step.numerator * Math.max(Math.abs(firstTick), lastTick))) {
        throw new GeneratorValidationError(helperId, 'A positive step and safe 2..11-tick lattice containing zero are required.');
    }
    const ticks = Array.from({length: lastTick - firstTick + 1}, (_, index) =>
        makeSignedRational((firstTick + index) * step.numerator, step.denominator));
    return {minimum: ticks[0]!, maximum: ticks[ticks.length - 1]!, step: {...step}, ticks, zeroIndex: -firstTick || 0,
        tickNotations: ticks.map(value => makeCoordinateNotation(value, notationKind, decimalScale)),
        stepNotation: makeCoordinateNotation(step, notationKind, decimalScale)};
}

/** Locate one exact value without introducing an artificial second coordinate. */
export function makeCoordinateLocation(axis: RationalCoordinateAxis, tickIndex: number,
    notation?: SignedRationalNotation): FormattedSignedRationalLocation {
    if (!isRationalCoordinateAxis(axis) || !integer(tickIndex) || tickIndex < 0 || tickIndex >= axis.ticks.length) {
        throw new GeneratorValidationError(helperId, 'A coherent exact axis and valid tick index are required.');
    }
    const value = axis.ticks[tickIndex]!;
    const selected = notation === undefined ? axis.tickNotations[tickIndex]! : notation;
    if (!isCoordinateNotation(value, selected)) {
        throw new GeneratorValidationError(helperId, 'Location notation must equal its exact value.');
    }
    return {value: {...value}, tickIndex, notation: {...selected}, sign: Math.sign(value.numerator) as -1 | 0 | 1,
        magnitude: absoluteSignedRational(value)};
}

export function makeCoordinatePoint(id: string, axes: RationalCoordinateAxes, xTickIndex: number, yTickIndex: number,
    notations?: {x: SignedRationalNotation; y: SignedRationalNotation}): RationalCoordinatePoint {
    if (!isRationalCoordinateAxes(axes) || typeof id !== 'string' || !id || id.trim() !== id
        || !integer(xTickIndex) || xTickIndex < 0 || xTickIndex >= axes.x.ticks.length
        || !integer(yTickIndex) || yTickIndex < 0 || yTickIndex >= axes.y.ticks.length) {
        throw new GeneratorValidationError(helperId, 'A coherent exact frame, identifier and valid coordinate tick indices are required.');
    }
    const xValue = axes.x.ticks[xTickIndex]!;
    const yValue = axes.y.ticks[yTickIndex]!;
    const selected = notations === undefined ? {x: axes.x.tickNotations[xTickIndex]!, y: axes.y.tickNotations[yTickIndex]!} : notations;
    if (!record(selected) || !isCoordinateNotation(xValue, selected.x) || !isCoordinateNotation(yValue, selected.y)) {
        throw new GeneratorValidationError(helperId, 'Point notation must equal its exact coordinate value.');
    }
    const x = makeCoordinateLocation(axes.x, xTickIndex, selected.x);
    const y = makeCoordinateLocation(axes.y, yTickIndex, selected.y);
    return {id, x, y, locationTag: coordinateLocationTag(x.sign, y.sign)};
}
