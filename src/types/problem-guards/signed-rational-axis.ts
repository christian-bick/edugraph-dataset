import type {SignedRational, SignedRationalAxis, SignedRationalLocation} from '../problems.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord as record, isSafeInteger as integer} from './values.ts';

const same = (first: SignedRational, second: SignedRational): boolean => first.numerator === second.numerator && first.denominator === second.denominator;

/** Complete increasing exact scale containing zero, without a sampler-only symmetry or tick-count cap. */
export function isSignedRationalAxis(value: unknown): value is SignedRationalAxis {
    if (!record(value) || !isCanonicalSignedRational(value.minimum) || !isCanonicalSignedRational(value.maximum)
        || !isCanonicalSignedRational(value.step) || value.step.numerator <= 0
        || !Array.isArray(value.ticks) || value.ticks.length < 2 || !Array.from(value.ticks).every(isCanonicalSignedRational)
        || !integer(value.zeroIndex) || value.zeroIndex < 0 || value.zeroIndex >= value.ticks.length) return false;
    const ticks: SignedRational[] = value.ticks;
    if (!same(value.minimum, ticks[0]!) || !same(value.maximum, ticks[ticks.length - 1]!) || ticks[value.zeroIndex]!.numerator !== 0) return false;
    const step = value.step;
    return ticks.slice(1).every((tick, index) => {
        const previous = ticks[index]!;
        return (BigInt(tick.numerator) * BigInt(previous.denominator) - BigInt(previous.numerator) * BigInt(tick.denominator)) * BigInt(step.denominator)
            === BigInt(step.numerator) * BigInt(tick.denominator) * BigInt(previous.denominator);
    });
}

/** Compare supplied location evidence with a tick on a previously validated axis. */
export function matchesAxisTick(value: unknown, axis: SignedRationalAxis): value is SignedRationalLocation {
    return record(value) && isCanonicalSignedRational(value.value) && isCanonicalSignedRational(value.magnitude)
        && integer(value.tickIndex) && value.tickIndex >= 0 && value.tickIndex < axis.ticks.length
        && same(value.value, axis.ticks[value.tickIndex]!) && !Object.is(value.sign, -0) && value.sign === Math.sign(value.value.numerator)
        && value.magnitude.numerator === Math.abs(value.value.numerator) && value.magnitude.denominator === value.value.denominator;
}

export function isSignedRationalLocation(value: unknown, axis: SignedRationalAxis): value is SignedRationalLocation {
    return isSignedRationalAxis(axis) && matchesAxisTick(value, axis);
}
