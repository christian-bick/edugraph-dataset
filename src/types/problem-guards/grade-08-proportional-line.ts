import type {SignedProportionalLineProblem} from '../grade-08-equations.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord} from './values.ts';

export function isSignedProportionalLineProblem(value: unknown): value is SignedProportionalLineProblem {
    if (!isRecord(value) || value.kind !== 'signed-proportional-line' || !isCanonicalSignedRational(value.slope)
        || !isRecord(value.origin) || value.origin.x !== 0 || value.origin.y !== 0
        || !isRecord(value.comparison) || !Number.isSafeInteger(value.comparison.x) || !Number.isSafeInteger(value.comparison.y)
        || !Number.isSafeInteger(value.extent) || (value.extent as number) < 3 || (value.extent as number) > 15) return false;
    const {x, y} = value.comparison as {x: number; y: number};
    return x > 0 && value.run === x && value.rise === y && Math.max(x, Math.abs(y)) < (value.extent as number)
        && x * value.slope.numerator === y * value.slope.denominator;
}
