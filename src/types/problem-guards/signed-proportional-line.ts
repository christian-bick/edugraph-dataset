import type {SignedProportionalLineProblem} from '../equations-and-slope.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord} from './values.ts';

export function isSignedProportionalLineProblem(value: unknown): value is SignedProportionalLineProblem {
    if (!isRecord(value) || value.kind !== 'signed-proportional-line' || !isCanonicalSignedRational(value.slope)
        || !isRecord(value.origin) || value.origin.x !== 0 || value.origin.y !== 0
        || !isRecord(value.comparison) || !Number.isSafeInteger(value.comparison.x) || !Number.isSafeInteger(value.comparison.y)
        || !isRecord(value.slopeTriangle) || !isRecord(value.slopeTriangle.start) || !isRecord(value.slopeTriangle.corner)
        || !isRecord(value.slopeTriangle.end) || !Number.isSafeInteger(value.slopeTriangle.start.x)
        || !Number.isSafeInteger(value.slopeTriangle.start.y)
        || !Number.isSafeInteger(value.extent) || (value.extent as number) < 3 || (value.extent as number) > 15) return false;
    const {x, y} = value.comparison as {x: number; y: number};
    const {start, corner, end, rise, run} = value.slopeTriangle as SignedProportionalLineProblem['slopeTriangle'];
    const numerator = BigInt(value.slope.numerator);
    const denominator = BigInt(value.slope.denominator);
    return x > 0 && value.run === x && value.rise === y && Math.max(x, Math.abs(y)) < (value.extent as number)
        && BigInt(x) * numerator === BigInt(y) * denominator
        && start.x > 0 && start.x < x && Math.abs(start.y) < (value.extent as number)
        && BigInt(start.x) * numerator === BigInt(start.y) * denominator
        && end.x === x && end.y === y && corner.x === x && corner.y === start.y
        && rise === y - start.y && run === x - start.x;
}
