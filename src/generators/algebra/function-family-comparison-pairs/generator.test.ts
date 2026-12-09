import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {ComparisonRule} from '../../../types/function-family-comparison-problems.ts';
import generator from './generator.ts';

function checkValue(r: ComparisonRule, x: number): number | null {
    switch (r.family) {
        case 'absolute':
            return r.k - Math.abs(x - r.h);
        case 'quadratic':
            return r.k - (x - r.h) ** 2;
        case 'linear':
            return r.slope * x - r.slope * r.zero;
        case 'cubic': {
            const [a, b, c] = r.roots;
            return x ** 3 - (a + b + c) * x ** 2 + (a * b + a * c + b * c) * x - a * b * c;
        }
        case 'exponential':
            return r.k + r.base ** (x - r.h);
        case 'reciprocal':
            return x === r.h ? null : (r.k * (x - r.h) + r.multiplier) / (x - r.h);
        case 'cosine':
            return r.k + r.amplitude * Math.cos(((2 * Math.PI) / r.period) * (x - r.h));
    }
}
it.each(['maximum', 'zeros', 'monotonicity', 'asymptotes', 'period'] as const)(
    'certifies the whole-function %s evidence, including ties',
    property => {
        const orders = new Set(),
            secondFamilies = new Set();
        for (let i = 0; i < 60; i++) {
            setSeed(i);
            const {data} = generator.generate({property}),
                [first, second] = data.studies;
            secondFamilies.add(second.rule.family);
            orders.add(Math.sign(first.value - second.value));
            expect(first.rule).not.toEqual(second.rule);
            for (const s of data.studies) {
                const r = s.rule;
                for (const p of [
                    ...s.table,
                    ...s.graph.marks,
                    ...s.graph.curves.flatMap(c => c.filter((_, i) => i % 17 === 0))
                ]) {
                    const y = checkValue(r, p.x);
                    if (y === null) expect(p.y).toBeNull();
                    else expect(p.y).toBeCloseTo(y, 8);
                }
                switch (r.family) {
                    case 'absolute':
                    case 'quadratic':
                        expect(s.value).toBe(checkValue(r, r.h));
                        expect(s.table.every(p => p.y! <= s.value)).toBe(true);
                        break;
                    case 'cubic':
                        expect(s.value).toBe(s.table.filter(p => p.y === 0).length);
                        expect(r.roots.every(z => Number.isInteger(z) && Math.abs(z) <= 3)).toBe(true);
                        break;
                    case 'linear':
                    case 'exponential':
                        expect(s.value).toBe(Math.sign(s.table[2]!.y! - s.table[1]!.y!));
                        break;
                    case 'reciprocal':
                        expect(s.value).toBe((s.table[1]!.y! + s.table[3]!.y!) / 2);
                        expect(s.table[2]!.y).toBeNull();
                        expect(s.graph.curves.every(c => c.every(p => p.x < r.h) || c.every(p => p.x > r.h))).toBe(true);
                        break;
                    case 'cosine':
                        expect(s.table[0]!.y).toBe(s.table[2]!.y);
                        expect(s.table[1]!.y!).toBeLessThan(s.table[0]!.y!);
                        expect(s.table[2]!.x - s.table[0]!.x).toBe(s.value);
                        break;
                }
            }
            setSeed(i);
            expect(generator.generate({property}).data).toEqual(data);
        }
        expect(orders).toEqual(new Set([-1, 0, 1]));
        if (property === 'maximum' || property === 'monotonicity') expect(secondFamilies.size).toBe(2);
    }
);
it('rejects unknown and missing profiles', () => {
    for (const cfg of [{}, {property: 'slope'}]) expect(() => generator.generate(cfg as never)).toThrow();
});
