import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isInvertibleFunctionProblem} from '../../../types/problem-guards/invertible-function.ts';
import generator from './generator.ts';

describe('restricted bijections and their parent relations', () => {
    it.each(['attained-output', 'inverse-expression', 'composition', 'correspondence', 'branch'] as const)(
        'preserves domains, images, both compositions and the exact tabulated witness for %s', relation => {
            const families = new Set(), branches = new Set(), cases = new Set();
            for (let seed = 0; seed < 100; seed++) {
                setSeed(seed);
                const {data} = generator.generate({relation});
                const {a, h, k, domain, image, candidate} = data;
                const square = data.family === 'square';
                families.add(data.family);
                branches.add(domain.side);
                cases.add(candidate.forwardCompositionDomain + '/' + candidate.multiplier);
                const f = (x: number) => square ? k + a * (x - h) ** 2 : k + a / Math.abs(x - h);
                const d = (y: number) => square ? Math.sqrt((y - k) / a) : a / (y - k);
                const g = (y: number) => h + candidate.side * candidate.multiplier * d(y);
                expect(isInvertibleFunctionProblem(data)).toBe(true);
                expect(domain.closed).toBe(square);
                expect(image.closed).toBe(square);
                expect(data.collision.left).toBeLessThan(data.collision.right);
                expect(f(data.collision.left)).toBe(f(data.collision.right));
                expect(f(data.preimage.x)).toBe(data.preimage.y);
                expect(data.pairs).toContainEqual(data.preimage);
                expect(new Set(data.pairs.map(row => row.y)).size).toBe(data.pairs.length);
                expect(data.curve.every((point, index) => !index || point.x > data.curve[index - 1]!.x)).toBe(true);
                for (const step of [0.25, 1, 2.5, 6]) {
                    const x = h + domain.side * step, y = f(x);
                    expect((y - k) * image.side).toBeGreaterThan(0);
                    expect(h + domain.side * d(y)).toBeCloseTo(x, 10);
                    expect(g(y)).toBeCloseTo(h + candidate.inputScale * (x - h), 10);
                    expect(candidate.inverse).toBe(Math.abs(g(y) - x) < 1e-8);
                    if (candidate.forwardCompositionDomain === 'full-image') {
                        expect((g(y) - h) * domain.side).toBeGreaterThan(0);
                        expect(f(g(y))).toBeCloseTo(k + candidate.outputScale * (y - k), 10);
                    } else {
                        expect((g(y) - h) * domain.side).toBeLessThan(0);
                        if (square) expect(g(k)).toBe(h);
                    }
                }
            }
            expect(families.size).toBe(2);
            expect(branches.size).toBe(2);
            expect(cases).toEqual(new Set(['full-image/1', 'full-image/2', 'edge-only/1', 'empty/1']));
        });

    it('replays the draw and rejects absent or unsupported configuration', () => {
        setSeed(175);
        const first = generator.generate({relation: 'composition'});
        setSeed(175);
        expect(generator.generate({relation: 'composition'})).toEqual(first);
        for (const invalid of [{}, {relation: 'sine'}, {relation: ''}]) {
            expect(() => generator.generate(invalid as never)).toThrow();
        }
        expect(isInvertibleFunctionProblem({...first.data, candidate: {...first.data.candidate, inverse: !first.data.candidate.inverse}})).toBe(false);
    });
});
