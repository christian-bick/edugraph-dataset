import type {ArcSectorMeasuresProblem, ExactArcAngle, ExactCircleQuantity} from '../arc-sector-problems.ts';
import type {AlgebraicScalar} from '../problems.ts';
import {divideAffineScalars, equalAffineScalars, multiplyAffineScalars} from './algebra-affine.ts';
import {sameStatementEvidence} from './algebra-statement.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord} from './values.ts';

const positive = (v: unknown): v is AlgebraicScalar => isCanonicalSignedRational(v) && v.numerator > 0;
const half = {numerator: 1, denominator: 2};
const quantity = (coefficient: AlgebraicScalar, piPower: ExactCircleQuantity['piPower']): ExactCircleQuantity => ({coefficient, piPower});
export function arcSectorEvidence(radius: AlgebraicScalar, imageRadius: AlgebraicScalar, radians: ExactArcAngle,
    unit: ArcSectorMeasuresProblem['unit']): ArcSectorMeasuresProblem {
    const rSquared = multiplyAffineScalars(radius, radius);
    const halfAngle = multiplyAffineScalars(half, radians.coefficient);
    return {unit, radius, imageRadius, radians, dilation: divideAffineScalars(imageRadius, radius),
        arcLength: quantity(multiplyAffineScalars(radius, radians.coefficient), radians.piPower),
        imageArcLength: quantity(multiplyAffineScalars(imageRadius, radians.coefficient), radians.piPower),
        fractionOfTurn: quantity(halfAngle, radians.piPower === 1 ? 0 : -1),
        diskArea: quantity(rSquared, 1), sectorArea: quantity(multiplyAffineScalars(rSquared, halfAngle), radians.piPower)};
}
export function isArcSectorMeasures(v: unknown): v is ArcSectorMeasuresProblem {
    if (!isRecord(v) || (v.unit !== 'cm' && v.unit !== 'm') || !positive(v.radius) || !positive(v.imageRadius)
        || equalAffineScalars(v.radius, v.imageRadius) || !isRecord(v.radians) || !positive(v.radians.coefficient)) return false;
    const {piPower, coefficient} = v.radians;
    // Both supported angle families are smaller than a full turn. Pure rational samples range up to six radians.
    if (piPower !== 1 && piPower !== 0) return false;
    const n = BigInt(coefficient.numerator), d = BigInt(coefficient.denominator);
    if (piPower === 1 ? n >= 2n * d : n > 6n * d) return false;
    try { return sameStatementEvidence(arcSectorEvidence(v.radius, v.imageRadius, {piPower,coefficient}, v.unit), v); }
    catch (error) {
        if (error instanceof RangeError) return false;
        throw error;
    }
}
