import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {isPlaneLinePositionProof, linePositionWitness} from '../../../types/plane-line-position-proof.ts';
import {PlaneAngleTheoremRelationsGenerator} from './generator.ts';

const generator = new PlaneAngleTheoremRelationsGenerator();

it.each([
    [[Area.Line, Area.ParallelismRelation, Area.ParallelTransversalAngleTheorem], 'parallel-converse', 'parallel'],
    [[Area.Line, Area.PerpendicularityRelation, Area.RightAngle], 'perpendicular-lines', 'perpendicular']
] as const)('generates exact givens for %s', (areas, theorem, position) => {
    const sample = generateWithLabels(generator, [...areas]);
    expect(sample?.data.linePosition?.kind).toBe(position);
    expect(new Set(sample?.labels)).toEqual(new Set(areas));
    const choices = new Set<number | string>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const first = generator.generate({theorem});
        setSeed(seed);
        expect(generator.generate({theorem})).toEqual(first);
        const proof = first.data.linePosition;
        expect(isPlaneLinePositionProof(proof)).toBe(true);
        if (!isPlaneLinePositionProof(proof)) throw new Error('Expected valid angle evidence.');
        const witness = linePositionWitness(proof);
        expect(first.data.triangle).toEqual(witness);
        if (proof.kind === 'parallel') {
            choices.add(proof.pair);
            const [a, b, c] = witness;
            expect(a[1]).toBe(c[1]);
            expect(b[0]).toBe(c[0]);
            expect(Math.atan2(b[1] - a[1], Math.abs(b[0] - a[0])) * 180 / Math.PI).toBeCloseTo(proof.acute);
        } else {
            choices.add(proof.tilt);
            const [, b, c] = witness;
            expect(b[0] * c[0] + b[1] * c[1]).toBeCloseTo(0);
        }
    }
    expect(choices.size).toBe(position === 'parallel' ? 3 : 4);
});

it('rejects invalid proof descriptors and leaves direct legacy angle tasks without the new evidence', () => {
    expect(isPlaneLinePositionProof({kind: 'parallel', pair: 'none', acute: 45, lean: 1, height: 2})).toBe(false);
    expect(isPlaneLinePositionProof({kind: 'perpendicular', tilt: 0})).toBe(false);
    expect(generator.generate({theorem: 'parallel-transversal'}).data.linePosition).toBeUndefined();
});
