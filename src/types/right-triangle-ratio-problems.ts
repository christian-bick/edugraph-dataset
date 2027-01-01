import type {EuclideanProofObligation} from './euclidean-proof-problems.ts';

/** A positive exact side length coefficient × √radicand, in the chosen length unit. */
export type ExactTriangleSide = Readonly<{coefficient: number; radicand: 1 | 2 | 3}>;

export type RightTriangleRatioProblem = Readonly<{
    ratio: 'sine' | 'cosine' | 'tangent';
    adjacent: ExactTriangleSide;
    opposite: ExactTriangleSide;
    hypotenuse: ExactTriangleSide;
    angleDegrees: number;
    requestedMeasure?: 'length' | 'angle';
    /** A common scale from the first right triangle to the second. */
    similarityScale: number;
    complementary: Readonly<{angle: number; given: 'sine' | 'cosine'}>;
    cofunctionWitness: Readonly<{acute: number; complement: number; commonLeg: ExactTriangleSide}> | null;
    specialAngle: 30 | 45 | 60;
    scenario: 'inclined-walkway' | 'roof-strut' | 'sloped-trail';
    identityProof?: RightTriangleRatioIdentityProof;
}>;

type RatioIdentityStep = 'same-angle-side-ratios' | 'positive-denominators' | 'cancel-hypotenuse';
export type RightTriangleRatioIdentityProof = EuclideanProofObligation<'nondegenerate-right-triangle' | 'same-acute-angle',
    'sine-over-cosine-is-tangent', RatioIdentityStep>;

export const rightTriangleRatioIdentityProof = (): RightTriangleRatioIdentityProof => ({
    givens: ['nondegenerate-right-triangle', 'same-acute-angle'],
    claim: 'sine-over-cosine-is-tangent',
    derivations: [{assumptions: [], steps: ['same-angle-side-ratios', 'positive-denominators', 'cancel-hypotenuse']}]
});

export function isRightTriangleRatioIdentity(data: RightTriangleRatioProblem): boolean {
    const {adjacent, opposite, hypotenuse, identityProof} = data;
    const sides = [adjacent, opposite, hypotenuse];
    if (!sides.every(side => side && Number.isSafeInteger(side.coefficient) && side.coefficient > 0
        && (side.radicand === 1 || side.radicand === 2 || side.radicand === 3))) return false;
    const square = (side: ExactTriangleSide) => BigInt(side.coefficient) ** 2n * BigInt(side.radicand);
    const expected = rightTriangleRatioIdentityProof();
    const steps = identityProof?.derivations?.[0]?.steps;
    return square(adjacent) + square(opposite) === square(hypotenuse)
        && identityProof?.claim === expected.claim && identityProof.givens?.length === 2
        && expected.givens.every((given, index) => identityProof.givens[index] === given)
        && identityProof.derivations?.length === 1 && identityProof.derivations[0]!.assumptions?.length === 0
        && steps?.length === 3 && expected.derivations[0]!.steps.every((step, index) => step === steps[index]);
}
