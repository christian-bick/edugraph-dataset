import {describe, expect, it} from 'vitest';
import {MotifTransformationsGenerator} from '../../generators/geometry/motif-transformations/generator.ts';
import {setSeed} from '../../lib/random.ts';
import type {OrnamentMotif, PlaneCoordinatePair} from '../geometry-problems.ts';
import {
    isMotifTransformationProblem, mapOrnamentMotif, motifOrientations, ornamentMotifTemplates, turnMotifPoint
} from './motif-transformations.ts';

function outlineKey(motif: OrnamentMotif): string {
    const minX = Math.min(...motif.map(([x]) => x));
    const minY = Math.min(...motif.map(([, y]) => y));
    return motif.map(([x, y]) => `${x - minX},${y - minY}`).sort().join(';');
}

describe('motif transformation witnesses', () => {
    it.each(ornamentMotifTemplates.map((motif, index) => ({motif, index})))(
        'proves the outline of motif $index has no rotational or mirror symmetry', ({motif}) => {
            const outlines = motifOrientations.flatMap(turn => [false, true].map(reflect => {
                const transform = ([x, y]: PlaneCoordinatePair) => turnMotifPoint([reflect ? -x : x, y], turn);
                return outlineKey(mapOrnamentMotif(motif, transform));
            }));
            expect(new Set(outlines).size).toBe(8);
        }
    );

    it('rejects a broken repeat, non-neighbor selection, and incorrect map', () => {
        setSeed(42);
        const data = new MotifTransformationsGenerator().generate({motion: 'rotation'}).data;
        const [first, second, middleA, middleB, lastA] = data.motifs;
        expect(isMotifTransformationProblem(data)).toBe(true);
        expect(isMotifTransformationProblem({...data, motifs: [first, second, middleA, middleB, lastA, lastA]})).toBe(false);
        expect(isMotifTransformationProblem({...data, targetIndex: data.sourceIndex})).toBe(false);
        expect(isMotifTransformationProblem({...data, motion: {kind: 'rotation', center: [24, 1], quarterTurns: 1}})).toBe(false);
        expect(isMotifTransformationProblem({...data, motion: {kind: 'translation', offset: [6, 0]}})).toBe(false);
        expect(isMotifTransformationProblem({...data, motion: {kind: 'reflection', axisX: 24}})).toBe(false);
    });
});
