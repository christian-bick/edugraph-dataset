import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isTriangleSimilarityProof, type TriangleCoordinates} from '../../../types/triangle-similarity-proofs.ts';
import {PlaneAngleTheoremRelationsGenerator} from './generator.ts';

const generator = new PlaneAngleTheoremRelationsGenerator();
const signedArea = ([[x, y], [u, v], [p, q]]: TriangleCoordinates) => (u - x) * (q - y) - (v - y) * (p - x);
describe('general AA and side proportionality figures', () => {
    it('produces both orientations, enlargements and reductions of the included base', () => {
        const scales = new Set<number>(), signs = new Set<number>();
        for (let i = 0; i < 80; i++) {
            setSeed(i);
            const {data} = generator.generate({theorem: 'aa-transformation'});
            const witness = data.similarityProof!;
            expect(isTriangleSimilarityProof(witness)).toBe(true);
            if (witness.figure.kind !== 'aa') throw Error('Expected two triangles');
            const [source, image] = witness.figure.triangles;
            scales.add(Math.sign(data.dilation - 1));
            signs.add(Math.sign(signedArea(source) * signedArea(image)));
            expect(Math.abs(signedArea(image) / signedArea(source))).toBeCloseTo(data.dilation ** 2);
            expect(isTriangleSimilarityProof({...witness, figure: {...witness.figure, scale: data.dilation + 2}})).toBe(false);
        }
        expect(scales).toEqual(new Set([-1, 1]));
        expect(signs).toEqual(new Set([-1, 1]));
    });
    it.each(['parallel-section', 'proportional-section'] as const)('retains the exact interior division in %s', theorem => {
        const ratios = new Set<string>();
        for (let i = 0; i < 40; i++) {
            setSeed(i);
            const {data} = generator.generate({theorem});
            const proof = data.similarityProof!;
            expect(isTriangleSimilarityProof(proof)).toBe(true);
            if (proof.figure.kind !== 'section') throw Error('Expected a section');
            ratios.add(proof.figure.fraction.join('/'));
            expect(isTriangleSimilarityProof({...proof, figure: {...proof.figure, e: proof.figure.d}})).toBe(false);
            expect(proof.givens).toContain(theorem === 'parallel-section' ? 'parallel-bases' : 'equal-division-ratios');
            expect(proof.claim).toBe(theorem === 'parallel-section' ? 'equal-division-ratios' : 'parallel-bases');
        }
        expect(ratios.size).toBe(3);
    });
});
