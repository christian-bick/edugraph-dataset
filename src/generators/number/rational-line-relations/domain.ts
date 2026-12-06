import type {RationalLineRelationProblem} from '../../../types/problems.ts';

export const axisRadius = 4;
const offsets = Array.from({length: axisRadius * 2 + 1}, (_, index) => index - axisRadius);

type LineFrame = Readonly<{denominator: number; startTick: number; endTick: number}>;
type MovementFrame = LineFrame & Readonly<{operandTick: number}>;

/** Every approach to the selected endpoint stays within the displayed scale. */
function buildFrames(changeSign: 1 | -1): MovementFrame[] {
    const frames: MovementFrame[] = [];
    for (const denominator of [2, 3]) for (const startTick of offsets) for (const operandTick of offsets) {
        const endTick = startTick + changeSign * operandTick;
        const hasSignedFraction = [startTick, operandTick].some(tick => tick < 0 && tick % denominator !== 0);
        if (hasSignedFraction && operandTick !== 0 && Math.abs(endTick) <= axisRadius) {
            frames.push({denominator, startTick, operandTick, endTick});
        }
    }
    return frames;
}

export const framesByRelation: Readonly<Record<Exclude<RationalLineRelationProblem['relation'], 'distance'>, readonly MovementFrame[]>> = {
    'directed-sum': buildFrames(1),
    'subtract-as-inverse': buildFrames(-1)
};

/** Distinct ordered points with a visible negative, nonintegral coordinate. */
function buildDistanceFrames(): LineFrame[] {
    const frames: LineFrame[] = [];
    for (const denominator of [2, 3]) for (const startTick of offsets) for (const endTick of offsets) {
        const hasSignedFraction = [startTick, endTick].some(tick => tick < 0 && tick % denominator !== 0);
        if (hasSignedFraction && startTick !== endTick) frames.push({denominator, startTick, endTick});
    }
    return frames;
}

export const distanceFrames: readonly LineFrame[] = buildDistanceFrames();
