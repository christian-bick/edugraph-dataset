import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isPlaneGridResizingProblem} from '../../../types/problem-guards/plane-grid-resizing.ts';
import {PlaneGridResizingGenerator} from './generator.ts';

const generator = new PlaneGridResizingGenerator();

describe('resizing anchored polygon outlines on a grid', () => {
    it('draws enlargements and reductions in every orientation with integral proportional edges', () => {
        const profiles = new Set<string>();
        const outlines = new Set<string>();
        for (let seed = 0; seed < 256; seed++) {
            setSeed(seed);
            const {data} = generator.generate({factor: seed % 2 === 0 ? 2 : 0.5});
            expect(isPlaneGridResizingProblem(data)).toBe(true);
            const {source, image, anchor, factor} = data;
            expect(source[0]).toEqual(anchor);
            expect(image[0]).toEqual(anchor);
            const lengths: number[] = [factor];
            source.forEach(([x, y], index) => {
                const next = (index + 1) % source.length;
                const [nextX, nextY] = source[next]!;
                const [imageX, imageY] = image[index]!;
                const [nextImageX, nextImageY] = image[next]!;
                expect([nextImageX - imageX, nextImageY - imageY]).toEqual([(nextX - x) * factor, (nextY - y) * factor]);
                lengths.push(Math.abs(nextX - x) + Math.abs(nextY - y), Math.abs(nextImageX - imageX) + Math.abs(nextImageY - imageY));
            });
            expect(Math.min(...lengths)).toBeGreaterThan(0);
            expect(Math.max(...lengths)).toBeGreaterThan(5);
            expect(Math.max(...lengths)).toBeLessThanOrEqual(10);
            profiles.add(`${factor}/${Math.sign(source[1][0] - anchor[0])}/${Math.sign(source[5][1] - anchor[1])}`);
            outlines.add(JSON.stringify(source));
        }
        expect(profiles.size).toBe(8);
        expect(outlines.size).toBeGreaterThan(100);
    });

    it('replays the same shape, anchor and factor from the same seed', () => {
        setSeed('grid-resizing');
        const first = generator.generate({factor: 0.5});
        setSeed('grid-resizing');
        expect(generator.generate({factor: 0.5})).toEqual(first);
    });

    it('requires an admitted doubling or halving profile', () => {
        expect(() => generator.generate({})).toThrow('Required field "factor"');
        expect(() => generator.generate({factor: 3 as 2})).toThrow('doubling or halving factor');
    });
});
