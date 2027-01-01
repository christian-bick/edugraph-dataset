import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {CircleTheoremRelationsGenerator} from '../../../generators/geometry/circle-theorem-relations/generator.ts';
import generator from '../../../generators/geometry/right-triangle-ratio-relations/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {ViewTypeMap} from '../../../types/problems.ts';
import {rightTriangleRatioIdentityProof} from '../../../types/right-triangle-ratio-problems.ts';
import {EuclideanTheoremProofCore} from './euclidean-theorem-proof/view.tsx';
import {SemicircleAngleCalculationCore} from './semicircle-angle-calculation/view.tsx';

type ViewId = 'euclidean-theorem-proof' | 'semicircle-angle-calculation';
function payload<T extends ViewId>(viewId: T, data: ViewTypeMap[T], isSolutionView: boolean): ViewRenderPayload<T> {
    return {viewId, isSolutionView, seed: 1, targetLabels: [], problem: {type: 'shape', data, labels: []}};
}

it('shows the same diameter triangle and gives the missing acute angle only in the solution', () => {
    setSeed('diameter-angle');
    const {data} = new CircleTheoremRelationsGenerator().generate({relation: 'semicircle-angle'});
    const render = (solved: boolean) => renderToStaticMarkup(
        <SemicircleAngleCalculationCore config={{}} payload={payload('semicircle-angle-calculation', data, solved)} />);
    const question = render(false), solution = render(true);
    expect(question).toContain('data-angle-vertex=');
    expect(question).not.toContain('By Thales');
    expect(solution).toContain('By Thales');
    expect(solution).toContain(`<strong>${data.angleStudy!.missingDegrees}°</strong>`);
});

it.each([false, true])('shows the tangent proof premises and confines the deductions to the solution (%s)', digitalGeometry => {
    setSeed('diameter-construction');
    const {data} = new CircleTheoremRelationsGenerator().generate({relation: 'diameter-tangent'});
    const render = (solved: boolean) => renderToStaticMarkup(
        <EuclideanTheoremProofCore config={{digitalGeometry}} payload={payload('euclidean-theorem-proof', data, solved)} />);
    const question = render(false), solution = render(true);
    expect(question).not.toContain('data-role="inferred-right-angle"');
    expect(solution).toContain('data-role="inferred-right-angle"');
    expect(solution).toContain('every exterior P and either intersection');
    expect(question.includes('Digital construction record')).toBe(digitalGeometry);
    expect(solution.includes('Digital construction record')).toBe(digitalGeometry);
    expect(question).not.toContain('type="range"');
    expect(question.match(/data-role="diameter-tangent-diagram"/g)).toHaveLength(digitalGeometry ? 2 : 1);
    expect(solution.match(/data-role="inferred-right-angle"/g)).toHaveLength(digitalGeometry ? 2 : 1);
});

it('renders an arbitrary right triangle and reveals the three ratios only in the proof', () => {
    setSeed('shared-ratio-proof');
    const {data} = generator.generate({profile: {family: 'generic', ratio: 'tangent'}});
    const expanded = {...data, identityProof: rightTriangleRatioIdentityProof()};
    const render = (solved: boolean) => renderToStaticMarkup(
        <EuclideanTheoremProofCore payload={payload('euclidean-theorem-proof', expanded, solved)} />);
    const question = render(false), solution = render(true);
    expect(question).toContain('sin θ ÷ cos θ = tan θ');
    expect(question).not.toContain('sin θ = a/h');
    expect(solution).toContain('sin θ = a/h, cos θ = b/h and tan θ = a/b');
    expect(solution).toContain('b/h is nonzero');
    expect(solution).toContain('The common nonzero hypotenuse cancels');
});
