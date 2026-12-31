import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {TriangleLatticePoint} from '../../../types/plane-model-parts.ts';
import {PlaneModelPartsGenerator} from './generator.ts';

const generator = new PlaneModelPartsGenerator();
const doubledArea = (polygon: readonly TriangleLatticePoint[]) => Math.abs(polygon.reduce((sum, [x, y], index) => {
    const [nextX, nextY] = polygon[(index + 1) % polygon.length]!;
    return sum + x * nextY - y * nextX;
}, 0));

describe('plane model tiles', () => {
    it.each(['pattern-blocks', 'digital-tiles'] as const)('builds exact, varied %s tilings', material => {
        const sizes = new Set<number>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({material});
            expect(data.material).toBe(material);
            const {boundary, placedTiles} = data;
            expect(new Set(placedTiles.map(piece => piece.join('/'))).size).toBe(placedTiles.length);
            expect(placedTiles.every(piece => doubledArea(piece) === 1)).toBe(true);
            expect(doubledArea(boundary)).toBe(placedTiles.length);
            sizes.add(placedTiles.length);
            setSeed(seed);
            expect(generator.generate({material}).data).toEqual(data);
        }
        expect(sizes).toEqual(new Set([2, 3, 6]));
    });

    it('rejects unknown tiling media', () => {
        expect(() => generator.generate({material: 'clay'} as never)).toThrow('Expected physical pattern blocks');
        expect(() => generator.generate({})).toThrow();
    });
});
