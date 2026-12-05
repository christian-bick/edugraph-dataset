import type {RationalLineRelationProblem} from '../../../types/problems.ts';

export const axisRadius = 4;
const offsets = Array.from({length: axisRadius * 2 + 1}, (_, index) => index - axisRadius);

type Frame = Readonly<{denominator: number; startTick: number; operandTick: number; endTick: number}>;

/** Every approach to the selected endpoint stays within the displayed scale. */
function buildFrames(changeSign: 1 | -1): Frame[] {
    const frames: Frame[] = [];
    for (const denominator of [2, 3]) for (const startTick of offsets) for (const operandTick of offsets) {
        const endTick = startTick + changeSign * operandTick;
        const hasSignedFraction = [startTick, operandTick].some(tick => tick < 0 && tick % denominator !== 0);
        if (hasSignedFraction && operandTick !== 0 && Math.abs(endTick) <= axisRadius) {
            frames.push({denominator, startTick, operandTick, endTick});
        }
    }
    return frames;
}

export const framesByRelation: Readonly<Record<RationalLineRelationProblem['relation'], readonly Frame[]>> = {
    'directed-sum': buildFrames(1),
    'subtract-as-inverse': buildFrames(-1)
};
