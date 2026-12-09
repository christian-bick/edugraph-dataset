import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {circleSimilarity, isCircleSimilarity} from '../../../types/circle-theorem-problems.ts';
import {CircleSimilarityRelationsGenerator} from './generator.ts';

it('maps each circle onto the other, including equal radii and coincident centers', () => {
    const generator = new CircleSimilarityRelationsGenerator(), cases = new Set<number>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = generator.generate(), [p, q] = data.centers, [r, s] = data.radii;
        cases.add(Math.sign(s - r));
        expect(isCircleSimilarity(data)).toBe(true);
        for (const theta of [0, 0.6, 1.7, 3.2, 5.8]) {
            const x = p[0] + r * Math.cos(theta), y = p[1] + r * Math.sin(theta);
            const u = q[0] + data.scale * (x - p[0]), v = q[1] + data.scale * (y - p[1]);
            expect(Math.hypot(u - q[0], v - q[1])).toBeCloseTo(s, 10);
            expect(p[0] + (u - q[0]) / data.scale).toBeCloseTo(x, 10);
            expect(p[1] + (v - q[1]) / data.scale).toBeCloseTo(y, 10);
        }
        expect(isCircleSimilarity({...data, scale: -1})).toBe(false);
    }
    expect(cases).toEqual(new Set([-1, 0, 1]));
    expect(isCircleSimilarity(circleSimilarity([[3,4],[3,4]], [5,5]))).toBe(true);
});
