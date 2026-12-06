import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {IrrationalRationalBoundsGenerator} from './generator.ts';

it('produces the exact mathematical witnesses across selectable profiles', () => {
    const generator = new IrrationalRationalBoundsGenerator();
    const outcomes = new Set<boolean>();
    for (let seed = 0; seed < 30; seed++) {
        setSeed(seed);
        for (const profile of ['less', 'greater', 'location', 'expression'] as const) {
            const {data} = generator.generate({profile});
            const roots = data.kind === 'irrational-comparison' ? [data.left.root, data.right.root] : [data.root];
            for (const {radicand, bounds} of roots) {
                for (const {lower, upper} of bounds) {
                    expect(lower ** 2).toBeLessThan(radicand);
                    expect(upper ** 2).toBeGreaterThan(radicand);
                }
            }
            if (data.kind === 'irrational-location') {
                const {tenthsIndex, tickValues, hundredthsIndex} = data.zoom;
                expect(tickValues).toHaveLength(11);
                expect(tickValues[0]).toBeCloseTo(data.tickValues[tenthsIndex]!);
                expect(tickValues[10]).toBeCloseTo(data.tickValues[tenthsIndex + 1]!);
                expect(tickValues[hundredthsIndex]).toBe(data.root.bounds[2]!.lower);
                expect(tickValues[hundredthsIndex + 1]).toBe(data.root.bounds[2]!.upper);
                for (let index = 1; index < tickValues.length; index++) {
                    expect(tickValues[index]! - tickValues[index - 1]!).toBeCloseTo(0.01);
                }
            }
            if (data.kind === 'irrational-comparison') {
                const [less, greater] = data.order === '<' ? [data.left, data.right] : [data.right, data.left];
                expect(less.root.bounds[1]!.lower + less.addend).toBeCloseTo(greater.root.bounds[1]!.lower + greater.addend);
                expect(less.root.bounds[2]!.upper + less.addend).toBeLessThan(greater.root.bounds[2]!.lower + greater.addend);
                expect(Number(less.addend === 0) + Number(greater.addend === 0)).toBe(1);
                outcomes.add(less.addend !== 0);
            }
        }
    }
    expect(outcomes).toEqual(new Set([true, false]));
});

it('rejects unknown comparison profiles', () => {
    const generator = new IrrationalRationalBoundsGenerator();
    expect(() => generator.generate({profile: 'unknown'} as never)).toThrow('irrational-bounds profile');
    expect(() => generator.generate({})).toThrow();
});
