import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {type CutPiece, shapeCutSignature} from '../../../types/shape-dissection-scene.ts';
import {ShapeDissectionScenesGenerator} from './generator.ts';

const generator = new ShapeDissectionScenesGenerator();
const area = (piece: CutPiece) => Math.abs(piece.reduce((sum, point, index) => {
    const next = piece[(index + 1) % piece.length]!;
    return sum + point.x * next.y - point.y * next.x;
}, 0)) / 2;

describe('rectangle-cut scenes', () => {
    it('replays a unique matching pair among noncongruent complete alternatives', () => {
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate();
            const signatures = data.sections.map(section => shapeCutSignature(data.height, section.cut));
            expect(new Set(signatures).size).toBe(3);
            expect(signatures.filter(signature => signature === shapeCutSignature(data.height, data.rectangleCut))).toHaveLength(1);
            for (const section of data.sections) {
                const [upper, lower] = section.pieces;
                expect(area(upper)).toBeGreaterThan(0);
                expect(area(lower)).toBeGreaterThan(0);
                expect(area(upper) + area(lower)).toBe(data.width * data.height);
                expect(upper[3]).toEqual(lower[0]);
                expect(upper[2]).toEqual(lower[1]);
            }
            setSeed(seed);
            expect(generator.generate().data).toEqual(data);
        }
    });
});
