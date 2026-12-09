import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';

describe('growth model laws', () => {
    it.each(['affine', 'exponential'] as const)('checks interval invariants and equality witnesses for %s models', family => {
        const changes = new Set<number>();
        for (let seed = 1; seed <= 50; seed++) {
            setSeed(seed * 7129);
            const {data} = generator.generate({family});
            expect(data.family).toBe(family);
            const {affine, exponential, points} = data;
            const evaluate = (x: number) => family === 'affine' ? affine.initial + affine.difference * x
                : exponential.initial * exponential.factor ** x;
            expect(points.every(({x, y}) => y === evaluate(x))).toBe(true);
            expect(data.equality.output).toBe(evaluate(data.equality.input));
            const change = family === 'affine' ? affine.difference : exponential.percent;
            changes.add(Math.sign(change));
            expect(exponential.factor).toBe(1 + exponential.percent / 100);
            expect(new Set(data.classificationOrder).size).toBe(3);
            setSeed(seed * 7129);
            expect(generator.generate({family}).data).toEqual(data);
        }
        expect(changes).toEqual(new Set([-1, 1]));
    });

    it('requires a supported family', () => expect(() => generator.generate({})).toThrow());
});
