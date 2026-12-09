import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {TriangleCongruenceMotionRelationsGenerator} from '../../../../generators/geometry/triangle-congruence-motion-relations/generator.ts';
import type {TriangleMotionProof} from '../../../../types/euclidean-proof-problems.ts';
import {EuclideanTheoremProofCore} from './view.tsx';

const generator = new TriangleCongruenceMotionRelationsGenerator();
const render = (data: TriangleMotionProof, isSolutionView: boolean) => renderToStaticMarkup(<EuclideanTheoremProofCore
    payload={{problem: {data, labels: [], type: 'shape'}, isSolutionView, seed: 1, targetLabels: [], viewId: 'euclidean-theorem-proof'}}/>);
describe('direct Euclidean triangle proofs', () => {
    it.each(['asa', 'sas', 'sss', 'correspondence'] as const)('renders the general %s claim and gives a noncircular final-vertex argument', criterion => {
        const {data} = generator.generate({criterion});
        const q = render(data, false), a = render(data, true);
        expect(q).toContain('arbitrary nondegenerate triangles');
        expect(q).not.toContain('Worked answer');
        expect(q).toContain(criterion === 'correspondence' ? 'both directions' : 'position of the final vertex is forced');
        expect(a).toContain('Translate');
        expect(a).toContain('reflect across that line');
        expect(a).toContain('By the rigid-motion definition');
        expect(a).toContain(criterion === 'asa' ? 'noncollinear rays meet in exactly one point' : criterion === 'sss'
            ? 'common half-plane fixes the sign of y' : 'A ray has exactly one point at that distance');
        if (criterion === 'correspondence') {
            expect(a).toContain('Forward');
            expect(a).toContain('Converse');
            expect(a).toContain('preserves distances and angle measures');
        }
    });
    it('rejects a criterion proof whose alignment steps are missing', () => {
        const {data} = generator.generate({criterion: 'asa'});
        expect(() => render({...data, derivations: []}, false)).toThrow('proof evidence');
    });
});
