import {renderToStaticMarkup} from 'react-dom/server';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {PolyhedralNetsGenerator} from '../../../../generators/shape/polyhedral-nets/generator.ts';
import * as rng from '../../../../lib/random.ts';
import type {PolyhedralNetProblem} from '../../../../types/problems.ts';
import {buildLiteralNetFixtures} from '../polyhedral-net-fixtures.ts';
import {foldFaceMark, selectMarkedNetSeam} from '../polyhedral-net-folding.ts';
import {SolidNetFoldPredictionCore} from './view.tsx';

const fixtures = buildLiteralNetFixtures();

function render(data: PolyhedralNetProblem, markedSeam: number, isSolutionView: boolean) {
    return renderToStaticMarkup(<SolidNetFoldPredictionCore config={{markedSeam}} payload={{
        viewId: 'solid-net-fold-prediction', problem: {type: 'shape', data, labels: []},
        targetLabels: [], seed: 1, isSolutionView
    }} />);
}

afterEach(() => vi.restoreAllMocks());

describe('predict the matching edge of a folded net', () => {
    it.each(fixtures)('uses the exact marked face and mate from every supported net family fixture', data => {
        const {marked, mate} = selectMarkedNetSeam(data, 0);
        const mark = foldFaceMark(data, marked.faceId), matched = foldFaceMark(data, mate.faceId);
        const question = render(data, 0, false), solution = render(data, 0, true);
        expect(question.match(/data-role="marked-net-face"/g)).toHaveLength(data.net.faces.length);
        expect(question.match(/data-role="highlighted-fold-edge"/g)).toHaveLength(1);
        expect(question).toContain(`data-role="highlighted-fold-edge" data-face="${mark}"`);
        expect(question).not.toContain('data-role="fold-prediction-answer"');
        expect(solution.match(/data-role="highlighted-fold-edge"/g)).toHaveLength(2);
        expect(solution).toContain(`data-role="highlighted-fold-edge" data-face="${matched}"`);
        expect(solution).toContain(`Face ${matched} meets face ${mark}.`);
    });

    it('can ask about all seven separate cut seams for every admitted box and cube draw', () => {
        const generator = new PolyhedralNetsGenerator();
        const random = vi.spyOn(rng, 'random');
        for (let index = 0; index < 48; index++) {
            random.mockReturnValueOnce((index + 0.5) / 48);
            const {data} = generator.generate({solidFamily: 'rectangular-prism', mathematicalRelation: 'boundary-incidence'});
            const slots = Array.from({length: 7}, (_, slot) => selectMarkedNetSeam(data, slot));
            expect(new Set(slots.map(value => value.sourceEdge.edgeId))).toEqual(new Set(data.net.cutSeams.map(seam => seam.solidEdgeId)));
            for (const {sourceEdge, marked, mate} of slots) {
                expect(sourceEdge.incidences).toEqual([marked, mate]);
                expect(marked.faceId).not.toBe(mate.faceId);
                expect(data.net.hinges.some(hinge => hinge.solidEdgeId === sourceEdge.edgeId)).toBe(false);
            }
        }
    });

    it('rejects a payload whose matching cuts have been removed', () => {
        const data = fixtures[0]!;
        expect(() => render({...data, net: {...data.net, cutSeams: []}} as never, 0, false))
            .toThrow('The net and solid must have exact matching faces and fold edges.');
    });
});
