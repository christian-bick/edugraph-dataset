import type {EuclideanProofObligation} from './euclidean-proof-problems.ts';
import type {PlaneCoordinatePair} from './geometry-problems.ts';

export type TriangleCoordinates = readonly [PlaneCoordinatePair, PlaneCoordinatePair, PlaneCoordinatePair];
export type SimilarityProofProfile = 'aa-transformation' | 'parallel-section' | 'proportional-section' | 'hypotenuse-altitude';
export type SimilarityProofFigure =
    | {kind: 'aa'; triangles: readonly [TriangleCoordinates, TriangleCoordinates]; scale: number}
    | {kind: 'section'; triangle: TriangleCoordinates; d: PlaneCoordinatePair; e: PlaneCoordinatePair; fraction: readonly [number, number]}
    | {kind: 'altitude'; triangle: TriangleCoordinates; foot: PlaneCoordinatePair; projectionRatio: readonly [number, number]};

type Given = 'two-matched-angles' | 'interior-section-points' | 'parallel-bases' | 'equal-division-ratios' | 'right-angle';
type Claim = 'similarity-map' | 'equal-division-ratios' | 'parallel-bases' | 'pythagorean-identity';
type Step =
    | {result: 'bases-match'; by: 'dilation-ratio'}
    | {result: 'bases-and-sides-aligned'; by: 'rigid-motion-and-reflection'}
    | {result: 'third-vertices-coincide'; by: 'unique-ray-intersection'}
    | {result: 'similarity-map'; by: 'composition'}
    | {result: 'triangle-similarity'; by: 'parallel-angles-aa' | 'side-ratios-included-angle-sas'}
    | {result: 'whole-side-ratios'; by: 'corresponding-sides' | 'add-one-and-invert'}
    | {result: 'equal-division-ratios'; by: 'segment-addition'}
    | {result: 'parallel-bases'; by: 'corresponding-angles-converse'}
    | {result: 'two-right-subtriangles'; by: 'altitude-to-hypotenuse'}
    | {result: 'two-similarities'; by: 'right-and-shared-angles'}
    | {result: 'two-leg-squares'; by: 'corresponding-side-products'}
    | {result: 'pythagorean-identity'; by: 'hypotenuse-segment-addition'};

export interface TriangleSimilarityProof extends EuclideanProofObligation<Given, Claim, Step> {
    profile: SimilarityProofProfile;
    figure: SimilarityProofFigure;
}
const obligations: Record<SimilarityProofProfile, [Given[], Claim, Step[]]> = {
    'aa-transformation': [['two-matched-angles'], 'similarity-map', [
        {result: 'bases-match', by: 'dilation-ratio'}, {result: 'bases-and-sides-aligned', by: 'rigid-motion-and-reflection'},
        {result: 'third-vertices-coincide', by: 'unique-ray-intersection'}, {result: 'similarity-map', by: 'composition'}]],
    'parallel-section': [['interior-section-points', 'parallel-bases'], 'equal-division-ratios', [
        {result: 'triangle-similarity', by: 'parallel-angles-aa'}, {result: 'whole-side-ratios', by: 'corresponding-sides'},
        {result: 'equal-division-ratios', by: 'segment-addition'}]],
    'proportional-section': [['interior-section-points', 'equal-division-ratios'], 'parallel-bases', [
        {result: 'whole-side-ratios', by: 'add-one-and-invert'}, {result: 'triangle-similarity', by: 'side-ratios-included-angle-sas'},
        {result: 'parallel-bases', by: 'corresponding-angles-converse'}]],
    'hypotenuse-altitude': [['right-angle'], 'pythagorean-identity', [
        {result: 'two-right-subtriangles', by: 'altitude-to-hypotenuse'}, {result: 'two-similarities', by: 'right-and-shared-angles'},
        {result: 'two-leg-squares', by: 'corresponding-side-products'}, {result: 'pythagorean-identity', by: 'hypotenuse-segment-addition'}]]
};
function proof(profile: SimilarityProofProfile, figure: SimilarityProofFigure): TriangleSimilarityProof {
    const [givens, claim, steps] = obligations[profile];
    return {profile, figure, givens, claim, derivations: [{assumptions: [], steps}]};
}

export function angleAngleProof(triangle: TriangleCoordinates, scale: number, orientation: 1 | -1) {
    const image = ([x, y]: PlaneCoordinatePair): PlaneCoordinatePair => [15 - orientation * scale * y, 4 + scale * x];
    return proof('aa-transformation', {kind: 'aa', triangles: [triangle, [image(triangle[0]), image(triangle[1]), image(triangle[2])]], scale});
}

export function triangleSectionProof(profile: 'parallel-section' | 'proportional-section', triangle: TriangleCoordinates, fraction: readonly [number, number]) {
    const [a, b, c] = triangle;
    const t = fraction[0] / fraction[1];
    const divide = ([x, y]: PlaneCoordinatePair): PlaneCoordinatePair => [a[0] + (x - a[0]) * t, a[1] + (y - a[1]) * t];
    return proof(profile, {kind: 'section', triangle, d: divide(b), e: divide(c), fraction});
}

export function hypotenuseAltitudeProof(ac: number, bc: number) {
    const triangle: TriangleCoordinates = [[ac, 0], [0, bc], [0, 0]];
    const numerator = ac ** 2, denominator = numerator + bc ** 2;
    const fraction = numerator / denominator;
    return proof('hypotenuse-altitude', {kind: 'altitude', triangle, projectionRatio: [numerator, denominator],
        foot: [ac * (1 - fraction), bc * fraction]});
}

const point = (p: unknown): p is PlaneCoordinatePair => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);
const cross = (a: PlaneCoordinatePair, b: PlaneCoordinatePair, c: PlaneCoordinatePair) =>
    (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const triangle = (t: unknown): t is TriangleCoordinates => Array.isArray(t) && t.length === 3 && t.every(point)
    && Math.abs(cross(t[0]!, t[1]!, t[2]!)) > 1e-8;
const close = (u: number, v: number) => Math.abs(u - v) < 1e-8 * Math.max(1, Math.abs(u), Math.abs(v));
const distance = (a: PlaneCoordinatePair, b: PlaneCoordinatePair) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function isTriangleSimilarityProof(value: unknown): value is TriangleSimilarityProof {
    if (!value || typeof value !== 'object') return false;
    const data = value as Partial<TriangleSimilarityProof>;
    if (!data.profile || !Object.hasOwn(obligations, data.profile) || !data.figure) return false;
    const [givens, claim, steps] = obligations[data.profile], {figure} = data;
    const branch = data.derivations?.[0];
    if (data.claim !== claim || !Array.isArray(data.givens) || data.givens.length !== givens.length || !givens.every(g => data.givens!.includes(g))
        || data.derivations?.length !== 1 || !Array.isArray(branch?.assumptions) || branch.assumptions.length || !Array.isArray(branch.steps)
        || branch.steps.length !== steps.length || steps.some((s, i) => s.by !== branch.steps[i]?.by || s.result !== branch.steps[i]?.result)) return false;
    if (figure.kind === 'aa') {
        if (data.profile !== 'aa-transformation' || !(figure.scale > 0) || !Array.isArray(figure.triangles)
            || figure.triangles.length !== 2 || !figure.triangles.every(triangle)) return false;
        const [left, right] = figure.triangles;
        return ([0, 1, 2] as const).every(i => close(distance(right[i], right[(i + 1) % 3]!), figure.scale * distance(left[i], left[(i + 1) % 3]!)));
    }
    if (!triangle(figure.triangle)) return false;
    const [a, b, c] = figure.triangle;
    if (figure.kind === 'section') {
        if ((data.profile !== 'parallel-section' && data.profile !== 'proportional-section') || !point(figure.d) || !point(figure.e)
            || !point(figure.fraction) || !figure.fraction.every(Number.isInteger)) return false;
        const ratio = figure.fraction[0] / figure.fraction[1];
        return ratio > 0 && ratio < 1 && ([0, 1] as const).every(i =>
            close(figure.d[i], a[i] + ratio * (b[i] - a[i])) && close(figure.e[i], a[i] + ratio * (c[i] - a[i])));
    }
    if (figure.kind !== 'altitude' || data.profile !== 'hypotenuse-altitude' || !point(figure.foot) || !point(figure.projectionRatio)) return false;
    const [p, q] = figure.projectionRatio, {foot} = figure;
    return p > 0 && q > p && close((a[0] - c[0]) * (b[0] - c[0]) + (a[1] - c[1]) * (b[1] - c[1]), 0)
        && close((foot[0] - c[0]) * (b[0] - a[0]) + (foot[1] - c[1]) * (b[1] - a[1]), 0)
        && ([0, 1] as const).every(i => close(foot[i], a[i] + p / q * (b[i] - a[i])));
}
