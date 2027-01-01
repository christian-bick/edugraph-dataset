import type {EuclideanProofObligation} from './euclidean-proof-problems.ts';
import type {PlaneCoordinatePair as Point} from './geometry-problems.ts';

export type CircleSimilarityProblem = EuclideanProofObligation<'positive-radii', 'circles-similar',
    {result: 'centers-coincide'; by: 'translation'} | {result: 'image-on-target'; by: 'positive-radius-ratio'}
    | {result: 'every-target-point-reached'; by: 'inverse-dilation-and-translation'}> & {
    kind: 'circle-similarity-relations';
    centers: readonly [Point, Point]; radii: readonly [number, number]; translation: Point; scale: number;
};
export function circleSimilarity(centers: readonly [Point, Point], radii: readonly [number, number]): CircleSimilarityProblem {
    const [p, q] = centers, [r, s] = radii;
    return {kind: 'circle-similarity-relations', centers, radii, translation: [q[0] - p[0], q[1] - p[1]], scale: s / r,
        givens: ['positive-radii'], claim: 'circles-similar', derivations: [{assumptions: [], steps: [
            {result: 'centers-coincide', by: 'translation'}, {result: 'image-on-target', by: 'positive-radius-ratio'},
            {result: 'every-target-point-reached', by: 'inverse-dilation-and-translation'}
        ]}]};
}

export type CircleRelationship = 'chord-radius' | 'central-inscribed' | 'circumscribed' | 'diameter-angle' | 'radius-tangent' | 'cyclic-quadrilateral';
export type SemicircleAngleStudy = Readonly<{givenVertex: 'A' | 'B'; givenDegrees: number; missingDegrees: number}>;
export type DiameterTangentStudy = EuclideanProofObligation<'external-point' | 'common-circle-point', 'external-line-tangent',
    {result: 'right-angle-at-contact'; by: 'diameter-angle'} | {result: 'line-perpendicular-to-radius'; by: 'right-angle'}
    | {result: 'external-line-tangent'; by: 'perpendicular-radius-criterion'}> & Readonly<{
    external: Point;
    auxiliaryCenter: Point;
    auxiliaryRadius: number;
    contacts: readonly [Point, Point];
}>;

export interface CircleTheoremProblem {
    kind: 'circle-theorem-relations';
    relation: CircleRelationship;
    center: Point;
    radius: number;
    /** Angles in degrees, counterclockwise. A and B bound the minor arc centered at bearing. */
    bearing: number;
    halfCentralAngle: number;
    vertexAngle: number;
    a: Point; b: Point; c: Point; chordMidpoint: Point; radiusEndpoint: Point;
    tangentIntersection: Point | null;
    arc: {kind: 'minor' | 'major' | 'semicircle'; degrees: number};
    inscribedDegrees: number;
    angleStudy?: SemicircleAngleStudy;
    tangentStudy?: DiameterTangentStudy;
    cyclic: EuclideanProofObligation<'four-points-in-circular-order', 'opposite-angles-supplementary',
        {result: 'opposite-angles-half-arcs'; by: 'inscribed-angle-theorem'} | {result: 'opposite-sums-180'; by: 'complementary-arcs-of-full-turn'}>
        & {vertices: readonly [Point, Point, Point, Point]};
}

export function circleTheorem(relation: CircleRelationship, center: Point, radius: number, bearing: number,
    halfCentralAngle: number, vertexAngle: number): CircleTheoremProblem {
    const delta = relation === 'diameter-angle' ? 90 : halfCentralAngle;
    const rad = (angle: number) => angle * Math.PI / 180;
    const at = (angle: number, distance = radius): Point => [center[0] + distance * Math.cos(rad(angle)), center[1] + distance * Math.sin(rad(angle))];
    const a = at(bearing - delta), b = at(bearing + delta), c = at(vertexAngle);
    const separation = Math.abs(((vertexAngle - bearing + 540) % 360 + 360) % 360 - 180);
    const kind = delta === 90 ? 'semicircle' : separation < delta ? 'major' : 'minor';
    const degrees = kind === 'major' ? 360 - 2 * delta : 2 * delta;
    const cInFirstArc = separation < delta;
    const other = at(bearing + (cInFirstArc ? 168 : 12));
    return {kind: 'circle-theorem-relations', relation, center, radius, bearing, halfCentralAngle: delta, vertexAngle, a, b, c,
        chordMidpoint: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], radiusEndpoint: at(bearing),
        tangentIntersection: delta === 90 ? null : at(bearing, radius / Math.cos(rad(delta))),
        arc: {kind, degrees}, inscribedDegrees: degrees / 2,
        cyclic: {vertices: [a, cInFirstArc ? c : other, b, cInFirstArc ? other : c], givens: ['four-points-in-circular-order'],
            claim: 'opposite-angles-supplementary', derivations: [{assumptions: [], steps: [
                {result: 'opposite-angles-half-arcs', by: 'inscribed-angle-theorem'},
                {result: 'opposite-sums-180', by: 'complementary-arcs-of-full-turn'}
            ]}]}};
}
export function diameterTangentStudy(data: CircleTheoremProblem): DiameterTangentStudy {
    const {center, tangentIntersection, a, b} = data;
    if (data.relation !== 'radius-tangent' || !tangentIntersection) throw new RangeError('Expected an exterior point and two contacts.');
    const [x, y] = center, [externalX, externalY] = tangentIntersection;
    return {
        external: tangentIntersection,
        auxiliaryCenter: [(x + externalX) / 2, (y + externalY) / 2],
        auxiliaryRadius: Math.hypot(externalX - x, externalY - y) / 2,
        contacts: [a, b],
        givens: ['external-point', 'common-circle-point'], claim: 'external-line-tangent',
        derivations: [{assumptions: [], steps: [
            {result: 'right-angle-at-contact', by: 'diameter-angle'},
            {result: 'line-perpendicular-to-radius', by: 'right-angle'},
            {result: 'external-line-tangent', by: 'perpendicular-radius-criterion'}
        ]}]
    };
}

export function makeDiameterTangentConstruction(center: Point, radius: number, bearing: number, distanceRatio: number): CircleTheoremProblem {
    if (!Number.isFinite(distanceRatio) || distanceRatio <= 1) throw new RangeError('The point must lie outside the given circle.');
    const delta = Math.acos(1 / distanceRatio) * 180 / Math.PI;
    const data = circleTheorem('radius-tangent', center, radius, bearing, delta, bearing + 180);
    return {...data, tangentStudy: diameterTangentStudy(data)};
}

const point = (p: unknown): p is Point => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);
const same = (p: unknown, q: Point) => point(p) && Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-8;
export function isCircleSimilarity(p: CircleSimilarityProblem): boolean {
    if (!Array.isArray(p.centers) || p.centers.length !== 2 || !p.centers.every(point) || !Array.isArray(p.radii) || p.radii.length !== 2
        || !p.radii.every(r => Number.isFinite(r) && r > 0)) return false;
    const expected = circleSimilarity(p.centers, p.radii);
    const steps = p.derivations?.[0]?.steps;
    return same(p.translation, expected.translation) && p.scale === expected.scale && p.claim === expected.claim && p.givens?.[0] === 'positive-radii'
        && p.derivations?.length === 1 && steps?.length === 3 && expected.derivations[0]!.steps.every((s, i) => s.result === steps[i]?.result && s.by === steps[i]?.by);
}
export function isCircleTheorem(p: CircleTheoremProblem): boolean {
    if (!p || p.kind !== 'circle-theorem-relations' || !['chord-radius', 'central-inscribed', 'circumscribed', 'diameter-angle', 'radius-tangent','cyclic-quadrilateral'].includes(p.relation)
        || !point(p.center) || !Number.isFinite(p.radius) || p.radius <= 0 || !Number.isFinite(p.bearing) || !Number.isFinite(p.vertexAngle)
        || !(p.halfCentralAngle > 0 && p.halfCentralAngle <= 90) || (p.halfCentralAngle === 90) !== (p.relation === 'diameter-angle')) return false;
    if (p.angleStudy) {
        const {givenVertex, givenDegrees, missingDegrees} = p.angleStudy;
        const opposite = p.bearing + (givenVertex === 'A' ? 90 : -90);
        const separation = Math.abs(((p.vertexAngle - opposite + 540) % 360 + 360) % 360 - 180);
        if (p.relation !== 'diameter-angle' || p.tangentStudy || (givenVertex !== 'A' && givenVertex !== 'B')
            || !Number.isInteger(givenDegrees) || givenDegrees <= 0 || givenDegrees >= 90
            || separation !== 2 * givenDegrees || missingDegrees !== 90 - givenDegrees) return false;
    }
    if (p.tangentStudy) {
        if (p.relation !== 'radius-tangent' || !point(p.tangentIntersection) || !point(p.a) || !point(p.b)) return false;
        const expected = diameterTangentStudy(p);
        const study = p.tangentStudy;
        const steps = study.derivations?.[0]?.steps;
        if (!same(study.external, expected.external) || !same(study.auxiliaryCenter, expected.auxiliaryCenter)
            || study.auxiliaryRadius !== expected.auxiliaryRadius || study.auxiliaryRadius <= p.radius / 2
            || study.contacts?.length !== 2 || !expected.contacts.every((contact, index) => same(study.contacts[index], contact))
            || study.claim !== expected.claim || study.givens?.length !== 2 || !expected.givens.every((given, index) => study.givens[index] === given)
            || study.derivations?.length !== 1 || study.derivations[0]!.assumptions?.length !== 0 || steps?.length !== 3
            || !expected.derivations[0]!.steps.every((step, index) => steps[index]?.by === step.by
                && steps[index]?.result === step.result)) return false;
    }
    const e = circleTheorem(p.relation, p.center, p.radius, p.bearing, p.halfCentralAngle, p.vertexAngle);
    return (['a','b','c','chordMidpoint','radiusEndpoint'] as const).every(k => same(p[k], e[k]))
        && !same(p.c, p.a) && !same(p.c, p.b) && (e.tangentIntersection ? same(p.tangentIntersection, e.tangentIntersection) : p.tangentIntersection === null)
        && p.arc?.kind === e.arc.kind && p.arc.degrees === e.arc.degrees && p.inscribedDegrees === e.inscribedDegrees
        && (p.relation !== 'circumscribed' || p.arc.kind === 'minor')
        && Array.isArray(p.cyclic?.vertices) && p.cyclic.vertices.length === 4 && p.cyclic.vertices.every((v, i) => same(v, e.cyclic.vertices[i]!))
        && p.cyclic.claim === e.cyclic.claim && p.cyclic.givens?.[0] === e.cyclic.givens[0]
        && p.cyclic.derivations?.[0]?.steps?.length === 2 && e.cyclic.derivations[0]!.steps.every((s, i) =>
            s.by === p.cyclic.derivations[0]!.steps[i]?.by && s.result === p.cyclic.derivations[0]!.steps[i]?.result);
}
