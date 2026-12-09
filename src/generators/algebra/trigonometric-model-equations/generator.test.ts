import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isTrigonometricModel} from '../../../types/trigonometric-model-problems.ts';
import {TrigonometricModelEquationsGenerator} from './generator.ts';

const generator = new TrigonometricModelEquationsGenerator();
describe('trigonometric model equation roots', () => {
    it.each(['sine', 'cosine', 'tangent'] as const)('certifies the complete %s solution set and reproducible calculator result', family => {
        const f = family === 'sine' ? Math.sin : family === 'cosine' ? Math.cos : Math.tan, indices = new Set<number>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({family, relation: 'numerical-value'});
            expect(isTrigonometricModel(data)).toBe(true);
            expect(data.roots).toHaveLength(family === 'tangent' ? 2 : 4);
            expect(data.roots.map(r => r.time)).toEqual(data.roots.map(r => r.time).sort((a, b) => a - b));
            const multiplier = family === 'tangent' ? Math.PI : 2 * Math.PI;
            for (const {time} of [...data.roots, ...data.outside]) {
                expect(data.baseline + data.amplitude * f(multiplier * time / data.period)).toBeCloseTo(data.target, 9);
            }
            expect(data.roots.every(r => r.time > 0 && r.time < data.interval[1])).toBe(true);
            expect(data.outside[0].time).toBeLessThan(0);
            expect(data.outside[1].time).toBeGreaterThan(data.interval[1]);
            expect(data.calculator.rounded).toBe(data.roots[data.evaluatedIndex]!.time.toFixed(data.calculator.decimalPlaces));
            indices.add(data.evaluatedIndex);
            expect(isTrigonometricModel({...data, roots: data.roots.slice(1)})).toBe(false);
            expect(isTrigonometricModel({...data, calculator: {...data.calculator, angleMode: 'degrees'}})).toBe(false);
        }
        expect(indices.size).toBe(family === 'tangent' ? 2 : 4);
    });
    it('rejects empty or unsupported mathematical configurations', () => {
        expect(() => generator.generate({} as never)).toThrow();
        expect(() => generator.generate({family: 'invalid', relation: 'solution-set'} as never)).toThrow('supported');
        expect(() => generator.generate({family: 'sine', relation: 'invalid'} as never)).toThrow('supported');
    });
});
