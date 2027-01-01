import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {PlaneCoordinatePair, PlaneTransformationProblem} from '../../../../types/geometry-problems.ts';
import {transformPoint} from '../../../../types/plane-motion-math.ts';
import {SymmetryMapJustificationCore} from './view.tsx';

const source = [[-4, 0], [-1, -2], [1, -2], [4, 0], [1, 2], [-1, 2]] as const;
function problem(points: readonly PlaneCoordinatePair[]): PlaneTransformationProblem {
    const motion = {kind: 'reflection', axis: 'x'} as const;
    return {kind: 'plane-transformation-relations', relation: 'symmetry',
        trials: [{motions: [motion], stages: [points, points.map(point => transformPoint(point, motion))], correspondingMeasures: [Math.hypot(3, 2), Math.hypot(3, 2)]}]};
}
function render(data: PlaneTransformationProblem, isSolutionView: boolean): string {
    return renderToStaticMarkup(<SymmetryMapJustificationCore payload={{viewId: 'symmetry-map-justification',
        problem: {type: 'shape', data, labels: []}, seed: 1, targetLabels: [], isSolutionView}} />);
}

it('keeps the image in the solution and checks the full bijection on vertices and edges', () => {
    const question = render(problem(source), false);
    expect(question).toContain('data-reference="mirror"');
    expect(question).not.toContain('data-role="image-boundary"');
    const solution = render(problem(source), true);
    expect(solution).toContain('data-role="image-boundary"');
    expect(solution).toContain('B → F');
    expect(solution).toContain('AB → AF');
    expect(solution).toContain('complete boundary coincides');
});

it('marks a counterexample and rejects malformed geometry', () => {
    const asymmetry = [...source.slice(0, 4), [1, 3], source[5]] as readonly PlaneCoordinatePair[];
    const solution = render(problem(asymmetry), true);
    expect(solution).toContain('data-role="symmetry-counterexample"');
    expect(solution).toContain('no original vertex');
    expect(() => render({...problem(source), relation: 'line'}, true)).toThrow('exact rotation or reflection');
});
