import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isSlopeTriangleProblem} from '../../../types/problem-guards/grade-08-slope.ts';
import {SlopeTriangleConfigurationsGenerator} from './generator.ts';

describe('slope triangle configurations', () => {
    const generator = new SlopeTriangleConfigurationsGenerator();

    it('supplies different exact right triangles on the same oblique line', () => {
        const signs = new Set<number>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile: 'similar-triangles'});
            expect(isSlopeTriangleProblem(data)).toBe(true);
            const [first, second] = data.triangles;
            expect(first.run).not.toBe(second.run);
            expect(first.rise * second.run).toBe(second.rise * first.run);
            expect(first.rise).not.toBe(0);
            signs.add(Math.sign(data.slope.numerator));
        }
        expect(signs).toEqual(new Set([-1, 1]));
    });

    it.each(['through-origin', 'with-intercept'] as const)('supports both sloped and horizontal exemplars for %s', profile => {
        const signs = new Set<number>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile});
            expect(isSlopeTriangleProblem(data)).toBe(true);
            expect(data.triangles[1].start).toEqual({x: 0, y: data.intercept});
            expect(data.intercept === 0).toBe(profile === 'through-origin');
            signs.add(Math.sign(data.slope.numerator));
        }
        expect(signs).toEqual(new Set([-1, 0, 1]));
    });

    it('rejects unknown profiles and geometries off the line', () => {
        expect(() => generator.generate({profile: 'unknown'} as never)).toThrow('slope configuration');
        const {data} = generator.generate({profile: 'through-origin'});
        expect(isSlopeTriangleProblem({...data, intercept: 3})).toBe(false);
    });
});
