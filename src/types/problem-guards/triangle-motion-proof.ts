import type {EuclideanTriangle, TriangleMotionCriterion, TriangleMotionDeduction, TriangleMotionFact, TriangleMotionProof} from '../euclidean-proof-problems.ts';

const givens: Record<TriangleMotionCriterion, readonly TriangleMotionFact[]> = {
    correspondence: [],
    asa: ['first-angle', 'base-length', 'second-angle'],
    sas: ['base-length', 'first-angle', 'first-leg'],
    sss: ['base-length', 'first-leg', 'second-leg']
};
const correspondingParts: readonly TriangleMotionFact[] = ['base-length', 'first-leg', 'second-leg', 'first-angle', 'second-angle', 'third-angle'];

export function triangleMotionObligation(criterion: TriangleMotionCriterion): Pick<TriangleMotionProof, 'givens' | 'claim' | 'derivations'> {
    const align: readonly TriangleMotionDeduction[] = [
        {result: 'bases-coincide', by: 'translation-and-rotation'},
        {result: 'same-half-plane', by: 'base-line-reflection'},
        {result: 'third-vertices-coincide', by: criterion === 'asa' ? 'two-rays' : criterion === 'sss' ? 'two-distances' : 'ray-and-distance'},
        {result: 'triangles-congruent', by: 'composition-of-isometries'}
    ];
    if (criterion === 'correspondence') return {givens: [], claim: 'correspondence-equivalence', derivations: [
        {assumptions: ['rigid-motion-map'], steps: [{result: 'all-parts-equal', by: 'isometry-invariants'}]},
        {assumptions: correspondingParts, steps: align}
    ]};
    return {givens: givens[criterion], claim: 'rigid-motion-map', derivations: [{assumptions: [], steps: align}]};
}

function isTriangle(value: unknown): value is EuclideanTriangle {
    return Array.isArray(value) && value.length === 3 && value.every(vertex => vertex && typeof vertex.name === 'string'
        && /^[A-Z]$/.test(vertex.name) && Number.isFinite(vertex.x) && Number.isFinite(vertex.y))
        && (value[1].x - value[0].x) * (value[2].y - value[0].y) !== (value[1].y - value[0].y) * (value[2].x - value[0].x);
}
const matchesFacts = (actual: unknown, required: readonly TriangleMotionFact[]) =>
    Array.isArray(actual) && actual.length === required.length && required.every(fact => actual.includes(fact));

export function isTriangleMotionProof(value: unknown): value is TriangleMotionProof {
    if (!value || typeof value !== 'object') return false;
    const data = value as Partial<TriangleMotionProof>;
    if (data.kind !== 'triangle-motion-proof' || !data.criterion || !Object.hasOwn(givens, data.criterion)
        || !Array.isArray(data.triangles) || data.triangles.length !== 2 || !data.triangles.every(isTriangle)) return false;
    const [left, right] = data.triangles;
    if (new Set([...left, ...right].map(point => point.name)).size !== 6) return false;
    const squaredSide = (t: EuclideanTriangle, i: number, j: number) => (t[i]!.x - t[j]!.x) ** 2 + (t[i]!.y - t[j]!.y) ** 2;
    if (![[0, 1], [1, 2], [2, 0]].every(([i, j]) => squaredSide(left, i!, j!) === squaredSide(right, i!, j!))) return false;
    const expected = triangleMotionObligation(data.criterion);
    return data.claim === expected.claim && matchesFacts(data.givens, expected.givens)
        && Array.isArray(data.derivations) && data.derivations.length === expected.derivations.length
        && expected.derivations.every((required, i) => {
            const branch = data.derivations![i];
            return branch && matchesFacts(branch.assumptions, required.assumptions) && Array.isArray(branch.steps)
                && required.steps.length === branch.steps.length && required.steps.every((step, j) =>
                    branch.steps[j]?.result === step.result && branch.steps[j]?.by === step.by);
        });
}
