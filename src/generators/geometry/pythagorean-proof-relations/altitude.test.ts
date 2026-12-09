import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isTriangleSimilarityProof} from '../../../types/triangle-similarity-proofs.ts';
import {PythagoreanProofRelationsGenerator} from './generator.ts';

it('derives both exact leg-square products from a single interior altitude', () => {
    const generator = new PythagoreanProofRelationsGenerator();
    for (let i = 0; i < 40; i++) {
        setSeed(i);
        const {data} = generator.generate({direction: 'altitude'});
        const proof = data.similarityProof!;
        expect(isTriangleSimilarityProof(proof)).toBe(true);
        if (proof.figure.kind !== 'altitude') throw Error('Expected an altitude');
        const [p, q] = proof.figure.projectionRatio;
        const squaredHypotenuse = data.firstLeg ** 2 + data.secondLeg ** 2;
        expect(squaredHypotenuse * p).toBe(q * data.firstLeg ** 2);
        expect(squaredHypotenuse * (q - p)).toBe(q * data.secondLeg ** 2);
        expect(isTriangleSimilarityProof({...proof, figure: {...proof.figure, foot: [0, 0]}})).toBe(false);
    }
});
