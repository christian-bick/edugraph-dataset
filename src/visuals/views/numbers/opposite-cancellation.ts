import type {RationalOppositeRelationProblem} from '../../../types/problems.ts';
import {formatSignedRational} from './signed-meaning-helpers.ts';

export function oppositeSumText({oppositePair, zeroFixedPoint}: RationalOppositeRelationProblem): string {
    const positive = formatSignedRational(oppositePair.positive.value, true);
    const negative = formatSignedRational(oppositePair.negative.value);
    return `(${positive}) + (${negative}) = ${formatSignedRational(zeroFixedPoint.value)}`;
}
