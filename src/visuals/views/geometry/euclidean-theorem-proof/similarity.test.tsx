import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {PlaneAngleTheoremRelationsGenerator} from '../../../../generators/geometry/plane-angle-theorem-relations/generator.ts';
import {PythagoreanProofRelationsGenerator} from '../../../../generators/geometry/pythagorean-proof-relations/generator.ts';
import {TriangleTrigonometricRelationsGenerator} from '../../../../generators/geometry/triangle-trigonometric-relations/generator.ts';
import type {EuclideanTheoremProofProblem} from '../../../../types/problems.ts';
import {PlaneAngleArgument} from '../plane-angle-argument.tsx';
import {PythagoreanProof} from '../pythagorean-proof.tsx';
import {EuclideanTheoremProofCore} from './view.tsx';

const plane = new PlaneAngleTheoremRelationsGenerator(), pyth = new PythagoreanProofRelationsGenerator();
const trig = new TriangleTrigonometricRelationsGenerator();
const render = (data: EuclideanTheoremProofProblem, answer: boolean) => renderToStaticMarkup(<EuclideanTheoremProofCore
    payload={{problem: {data, labels: [], type: 'shape'}, isSolutionView: answer, seed: 1, targetLabels: [], viewId: 'euclidean-theorem-proof'}}/>);
describe('shared Euclidean proof presentation', () => {
    it.each(['aa-transformation', 'parallel-section', 'proportional-section'] as const)('renders the specific hypotheses and witnesses for %s', theorem => {
        const {data} = plane.generate({theorem});
        expect(render(data, false)).toContain('Write a direct proof');
        expect(render(data, false)).not.toContain('Worked answer');
        expect(render(data, true)).toContain(theorem === 'aa-transformation' ? 'intersect in just one point' : theorem === 'parallel-section'
            ? 'subtracting 1 gives DB/AD = EC/AE' : 'By the converse of the corresponding-angles theorem');
        expect(render(data, true)).toContain(theorem === 'aa-transformation' ? 'reflect across DE' : theorem === 'parallel-section' ? 'by AA' : 'by SAS similarity');
        for (const answer of [false, true]) expect(renderToStaticMarkup(<PlaneAngleArgument data={data} answer={answer}/>)).toContain('svg');
    });
    it('establishes each leg-square relation and supports the original rearrangement leaf', () => {
        const {data} = pyth.generate({direction: 'altitude'});
        const solution = render(data, true);
        expect(solution).toContain('AC² = AD · AB');
        expect(solution).toContain('BC² = BD · AB');
        expect(solution).toContain('(AD + BD) · AB');
        expect(renderToStaticMarkup(<PythagoreanProof data={data} answer/>)).toContain('leftover areas');
    });
    it('renders direct proofs for every legacy plane angle and Pythagorean output', () => {
        const legacy = [...(['aa', 'angle-sum', 'exterior-angle', 'parallel-transversal'] as const).map(theorem => plane.generate({theorem}).data),
            ...(['forward', 'converse'] as const).map(direction => pyth.generate({direction}).data)];
        for (const data of legacy) for (const mode of [false, true]) expect(render(data, mode)).toContain('direct proof');
    });
    it('requires both transversal congruences and a constructed auxiliary parallel for the triangle sum', () => {
        const trans = plane.generate({theorem: 'parallel-transversal'}).data;
        expect(render(trans, false)).toContain('both α = β and γ = β');
        expect(render(trans, true)).toContain('Translate by the vector from P to Q');
        expect(render(trans, true)).toContain('γ is vertically opposite α');
        const sum = plane.generate({theorem: 'angle-sum'}).data;
        expect(render(sum, false)).toContain('Draw a line through C parallel to AB');
        expect(render(sum, true)).toContain('together form a straight angle');
    });
    it.each(['sines', 'cosines', 'area'] as const)('derives %s for acute, right and exterior altitude cases', law => {
        for (const triangle of ['acute', 'right', 'obtuse'] as const) {
            const {data} = trig.generate({law, triangle, unknown: 'any'});
            expect(render(data, false)).not.toContain('Worked answer');
            const solution = render(data, true);
            expect(solution).toContain(law === 'cosines' ? 'projection is negative' : 'exterior angle 180° − A');
            expect(solution).toContain(law === 'sines' ? 'c/sin C' : law === 'cosines' ? 'cos² A + sin² A' : '½ch = ½bc sin A');
            if (triangle === 'right') expect(solution).toContain('H coincides with A');
        }
    });
});
