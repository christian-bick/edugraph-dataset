import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {PlaneGridMotionKind, PlaneGridMotionPolygon, PlaneGridMotionProblem} from '../../../types/geometry-problems.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import {buildPlaneGridMotion} from '../../../generators/geometry/plane-grid-motions/domain.ts';
import {planeGridMotions} from '../../../types/problem-guards/plane-grid-motion.ts';
import {ShapeDrawMirrorImageCore} from './shape-draw-mirror-image/view.tsx';
import {ShapePredictMotionCore} from './shape-predict-motion/view.tsx';

const setup = {
    kind: 'plane-grid-motion', gridSize: 16, motion: 'reflection',
    source: [[2, 6], [6, 6], [6, 7], [3, 7], [3, 9], [2, 9]],
    reflection: {axis: 'vertical', coordinate: 8},
    rotation: {center: [8, 5], quarterTurns: 3},
    translation: {offset: [8, 0]}
} as const satisfies Omit<PlaneGridMotionProblem, 'images'>;
const fixture = buildPlaneGridMotion(setup)!;

function payload<T extends 'shape-predict-motion' | 'shape-draw-mirror-image'>(viewId: T,
    data: PlaneGridMotionProblem, isSolutionView: boolean, seed = 0): ViewRenderPayload<T> {
    return {viewId, targetLabels: [], seed, isSolutionView, problem: {type: 'shape', labels: [], data}};
}

function picture(polygon: PlaneGridMotionPolygon): string {
    return polygon.map(([x, y]) => [10 + x * 14, 10 + (16 - y) * 14].join(',')).join(' ');
}

function predict(motion: PlaneGridMotionKind, solution: boolean, seed = 0): string {
    return renderToStaticMarkup(<ShapePredictMotionCore config={{}}
        payload={payload('shape-predict-motion', {...fixture, motion}, solution, seed)} />);
}

function mirror(motion: PlaneGridMotionKind, solution: boolean): string {
    return renderToStaticMarkup(<ShapeDrawMirrorImageCore config={{}}
        payload={payload('shape-draw-mirror-image', {...fixture, motion}, solution)} />);
}

it.each([
    ['reflection', 'mirror-axis', 'Flip the figure'],
    ['rotation', 'rotation-cue', 'quarter-turn clockwise'],
    ['translation', 'translation-cue', 'Follow the arrow']
] as const)('shows the %s instruction and three unselected congruent choices', (motion, cue, wording) => {
    const question = predict(motion, false);
    expect(question).toContain(wording);
    expect(question).toContain(`data-role="${cue}"`);
    expect(question.match(/data-option="[ABC]"/g)).toHaveLength(3);
    expect(question.match(/data-outline="candidate"/g)).toHaveLength(3);
    expect(question).not.toContain('data-selected');
    expect(question).not.toContain('movement-explanation');
    expect(question).not.toContain('<text');
    for (const candidate of Object.values(fixture.images)) {
        expect(question).toContain(`points="${picture(candidate)}"`);
    }
});

it.each(planeGridMotions)('marks the exact %s solution after shuffling the choices', motion => {
    const positions = new Set<string>();
    for (let seed = 0; seed < 6; seed++) {
        const solution = predict(motion, true, seed);
        const selected = solution.match(/data-option="([ABC])" data-selected="true"/)?.[1];
        expect(selected).toBeTruthy();
        positions.add(selected!);
        expect(solution).toMatch(new RegExp(`<polygon points="${picture(fixture.images[motion])}"[^>]+data-outline="answer"`));
        expect(solution).toContain(`${selected} matches.`);
        expect(solution).toContain('movement-explanation');
    }
    expect(positions).toEqual(new Set(['A', 'B', 'C']));
});

it.each(planeGridMotions)('draws the mirror of the same model when its selected motion is %s', motion => {
    const question = mirror(motion, false);
    const solution = mirror(motion, true);
    expect(question).toContain('Draw the mirror image across the dashed line.');
    expect(question).toContain('data-role="mirror-axis"');
    expect(question.match(/<polygon/g)).toHaveLength(1);
    expect(question).not.toContain('equal-distance-witnesses');
    expect(question).not.toContain('data-outline="answer"');
    expect(solution).toContain(`points="${picture(fixture.images.reflection)}"`);
    expect(solution).toContain('data-role="equal-distance-witnesses"');
    expect(solution.match(/<circle/g)).toHaveLength(4);
    expect(solution).toContain('matching original corner');
    expect(solution).not.toContain('<text');
});

it('supports horizontal mirror lines and a counterclockwise quarter-turn cue', () => {
    const horizontal = buildPlaneGridMotion({
        ...setup, source: [[6, 2], [6, 6], [7, 6], [7, 3], [9, 3], [9, 2]],
        reflection: {axis: 'horizontal', coordinate: 8},
        rotation: {center: [5, 8], quarterTurns: 1}, translation: {offset: [0, 8]}
    })!;
    const mirrorSolution = renderToStaticMarkup(<ShapeDrawMirrorImageCore config={{}}
        payload={payload('shape-draw-mirror-image', horizontal, true)} />);
    const turnQuestion = renderToStaticMarkup(<ShapePredictMotionCore config={{}}
        payload={payload('shape-predict-motion', {...horizontal, motion: 'rotation'}, false)} />);
    expect(mirrorSolution).toContain(`points="${picture(horizontal.images.reflection)}"`);
    expect(mirrorSolution).toMatch(/<line x1="10" y1="122" x2="234" y2="122"[^>]+data-role="mirror-axis"/);
    expect(turnQuestion).toContain('quarter-turn counterclockwise');
});

it('rejects invalid full payloads in both leaves', () => {
    const invalid = {...fixture, source: fixture.source.slice(0, 5)} as unknown as PlaneGridMotionProblem;
    expect(() => renderToStaticMarkup(<ShapePredictMotionCore config={{}}
        payload={payload('shape-predict-motion', invalid, false)} />)).toThrow('exact rigid images');
    expect(() => renderToStaticMarkup(<ShapeDrawMirrorImageCore config={{}}
        payload={payload('shape-draw-mirror-image', invalid, false)} />)).toThrow('exact rigid images');
});
