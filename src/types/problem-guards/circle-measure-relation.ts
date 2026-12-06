import type {AlgebraicScalar, CircleAreaCircumferenceProblem, CircleMeasureRelationProblem, CircleSingleMeasureProblem} from '../problems.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord} from './values.ts';

const positive = (value: unknown): value is AlgebraicScalar => isCanonicalSignedRational(value) && value.numerator > 0;

export function isCircleMeasureRelationProblem(value: unknown): value is CircleMeasureRelationProblem {
    if (!isRecord(value) || value.kind !== 'circle-measure-relations'
        || (value.profile !== 'area' && value.profile !== 'circumference' && value.profile !== 'area-circumference')
        || (value.site !== 'garden' && value.site !== 'fountain' && value.site !== 'courtyard')
        || (value.dimension !== 'radius' && value.dimension !== 'diameter')
        || !positive(value.radius) || !positive(value.diameter) || !positive(value.areaPiCoefficient) || !positive(value.circumferencePiCoefficient)) return false;

    const numerator = BigInt(value.radius.numerator);
    const denominator = BigInt(value.radius.denominator);
    return BigInt(value.diameter.numerator) * denominator === 2n * numerator * BigInt(value.diameter.denominator)
        && value.diameter.numerator === value.circumferencePiCoefficient.numerator
        && value.diameter.denominator === value.circumferencePiCoefficient.denominator
        && BigInt(value.areaPiCoefficient.numerator) * denominator ** 2n === numerator ** 2n * BigInt(value.areaPiCoefficient.denominator);
}

export function isCircleSingleMeasureProblem(value: unknown): value is CircleSingleMeasureProblem {
    return isCircleMeasureRelationProblem(value) && value.profile !== 'area-circumference';
}

export function isCircleAreaCircumferenceProblem(value: unknown): value is CircleAreaCircumferenceProblem {
    return isCircleMeasureRelationProblem(value) && value.profile === 'area-circumference';
}
