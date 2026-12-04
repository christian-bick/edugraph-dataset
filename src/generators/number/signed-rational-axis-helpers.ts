import {GeneratorValidationError} from '../../lib/errors.ts';
import {isSignedRationalAxis} from '../../types/problem-guards/signed-rational-axis.ts';
import {isSafeInteger as integer} from '../../types/problem-guards/values.ts';
import type {SignedRational, SignedRationalAxis, SignedRationalLocation} from '../../types/problems.ts';
import {absoluteSignedRational, isCanonicalSignedRational, makeSignedRational} from './signed-rational-helpers.ts';

export {isSignedRationalAxis, isSignedRationalLocation} from '../../types/problem-guards/signed-rational-axis.ts';

const helperId = 'signed-rational-axis';

/** A bounded readable lattice constructor; generic validation accepts wider complete scales. */
export function makeSignedRationalAxis(step: SignedRational, firstTick: number, lastTick: number): SignedRationalAxis {
    if (!isCanonicalSignedRational(step) || step.numerator <= 0 || !integer(firstTick) || !integer(lastTick)
        || firstTick > 0 || lastTick < 0 || lastTick <= firstTick || lastTick - firstTick > 10
        || !Number.isSafeInteger(step.numerator * Math.max(Math.abs(firstTick), lastTick))) {
        throw new GeneratorValidationError(helperId, 'A positive step and safe 2..11-tick lattice containing zero are required.');
    }
    const ticks = Array.from({length: lastTick - firstTick + 1}, (_, index) =>
        makeSignedRational((firstTick + index) * step.numerator, step.denominator));
    return {minimum: ticks[0]!, maximum: ticks[ticks.length - 1]!, step: {...step}, ticks, zeroIndex: -firstTick || 0};
}

export function makeSignedRationalLocation(axis: SignedRationalAxis, tickIndex: number): SignedRationalLocation {
    if (!isSignedRationalAxis(axis) || !integer(tickIndex) || tickIndex < 0 || tickIndex >= axis.ticks.length) {
        throw new GeneratorValidationError(helperId, 'A coherent exact scale and valid tick index are required.');
    }
    const value = axis.ticks[tickIndex]!;
    return {value: {...value}, tickIndex, sign: Math.sign(value.numerator) as -1 | 0 | 1, magnitude: absoluteSignedRational(value)};
}
