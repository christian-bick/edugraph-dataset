import type {NaturalExponentialInverseProblem} from '../natural-exponential-inverse.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord} from './values.ts';

export function isNaturalExponentialInverseProblem(value: unknown): value is NaturalExponentialInverseProblem {
    return isRecord(value) && value.kind === 'natural-exponential-inverse-pair' &&
        isCanonicalSignedRational(value.logarithmAfterExponential) &&
        isCanonicalSignedRational(value.exponentialAfterLogarithm) && value.exponentialAfterLogarithm.numerator > 0;
}
