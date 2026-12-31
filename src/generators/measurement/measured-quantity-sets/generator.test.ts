import {expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {isMeasuredQuantitySetProblem, measuredQuantityUnits} from '../../../types/problem-guards/measured-quantity-set.ts';
import {MeasuredQuantitySetsGenerator} from './generator.ts';

const generator = new MeasuredQuantitySetsGenerator();
const range = createCanonicalNumericRange(100, 20);

it.each(['greater', 'less', 'equal', 'order'] as const)('generates and replays truthful %s measurements in every unit', profile => {
    const seen = new Set<number>();
    for (const unit of measuredQuantityUnits) {
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const first = generator.generate({unit, profile});
            setSeed(seed);
            expect(generator.generate({unit, profile})).toEqual(first);
            expect(first.data.unit).toBe(unit);
            expect(isMeasuredQuantitySetProblem(first.data)).toBe(true);
            const {values} = first.data;
            const [a, b, c, d] = values;
            const shown = profile === 'order' ? values : [a, b];
            expect(hasCanonicalRangeWitness(shown, range)).toBe(true);
            shown.forEach(value => seen.add(value));
            switch (profile) {
                case 'greater': expect(a).toBeGreaterThan(b); break;
                case 'less': expect(a).toBeLessThan(b); break;
                case 'equal': expect(a).toBe(b); break;
                case 'order':
                    expect(new Set(values).size).toBe(4);
                    expect(a < b && b < c && c < d).toBe(false);
                    expect(a > b && b > c && c > d).toBe(false);
                    break;
            }
        }
    }
    expect(seen).toContain(21);
    expect(seen).toContain(99);
});

it('requires a supported exact unit and numerical relationship', () => {
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({unit: 'minute'})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({unit: 'second' as 'minute', profile: 'order'})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({unit: 'minute', profile: 'between' as 'order'})).toThrow(GeneratorValidationError);
});

it('keeps canonical companion values stable for an identical displayed comparison', () => {
    const companions = new Map<number, readonly number[]>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data: {values: [first, , third, fourth]}} = generator.generate({unit: 'minute', profile: 'equal'});
        const observed = companions.get(first);
        if (observed) expect([third, fourth]).toEqual(observed);
        else companions.set(first, [third, fourth]);
    }
    expect(companions.size).toBeLessThan(100);
});
