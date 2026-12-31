import {compareSignedRationals} from '../../../types/problem-guards/signed-rational.ts';
import type {RationalBinaryCalculationProblem} from '../../../types/problems.ts';
import {absoluteSignedRational, negateSignedRational} from '../../number/signed-rational-helpers.ts';
import {binaryFrames, buildBinary, metricContexts} from '../rational-calculation-domain.ts';

export const proposals = ['matches', 'opposite-sign', 'unchanged-quantity'] as const;

export function buildAdditionWithZeroReference(frame: typeof binaryFrames.addition[number],
    context: typeof metricContexts[number], proposal: typeof proposals[number]): RationalBinaryCalculationProblem {
    const data = buildBinary('addition', frame, context);
    const {finalValue} = data.calculation;
    const [start, change] = data.operands;
    const comparison = finalValue.numerator < 0 ? -1 : 1;
    const proposed = proposal === 'matches' ? finalValue : proposal === 'opposite-sign' ? negateSignedRational(finalValue)
        : comparison < 0 ? start.value : change.value;
    const startMagnitude = absoluteSignedRational(start.value);
    const magnitudes = comparison < 0 ? [startMagnitude, change.value] as const : [change.value, startMagnitude] as const;
    return {...data, resultReview: {
        proposed, reference: {numerator: 0, denominator: 1}, requiredRelation: 'at-or-below', comparison,
        correctProposal: compareSignedRationals(proposed, finalValue) === 0,
        distance: absoluteSignedRational(finalValue), magnitudes
    }};
}
