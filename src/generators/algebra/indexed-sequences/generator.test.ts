import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';

describe('indexed sequences', () => {
    it.each(['arithmetic', 'affine', 'geometric', 'either', 'sum'] as const)('builds exact recurrence and sum witnesses for %s', profile => {
        const ratios = new Set<number>();
        const origins = new Set<number>();
        for (let seed = 1; seed <= 60; seed++) {
            setSeed(seed * 7129);
            const {data} = generator.generate({profile});
            if (profile !== 'either') expect(data.family).toBe(profile === 'sum' || profile === 'geometric' ? 'geometric' : 'arithmetic');
            origins.add(data.firstIndex);
            expect(data.terms[0]).toEqual({index: data.firstIndex, value: data.firstTerm});
            for (let i = 1; i < data.terms.length; i++) {
                const previous = data.terms[i - 1]!, current = data.terms[i]!;
                expect(current.index).toBe(previous.index + 1);
                expect(current.value).toBe(data.family === 'arithmetic'
                    ? previous.value + data.common : previous.value * data.common);
            }
            const {firstTerm, ratio, count, sum} = data.geometricSum;
            if (data.affineIndexLaw) {
                const {coefficient, constant} = data.affineIndexLaw;
                expect(data.terms.every(term => term.value === coefficient * term.index + constant)).toBe(true);
            }
            ratios.add(ratio);
            expect(sum).toBe(Array.from({length: count}, (_, i) => firstTerm * ratio ** i).reduce((a, b) => a + b, 0));
            const steps = data.contextualModel.lastIndex - data.firstIndex;
            if (data.family === 'arithmetic') expect(data.contextualModel.firstTerm + steps * data.common).toBeGreaterThan(0);
            setSeed(seed * 7129);
            expect(generator.generate({profile}).data).toEqual(data);
        }
        expect(ratios).toEqual(new Set([0.5, 1, 2, 3]));
        expect(origins).toEqual(new Set([0, 1, 2, 3]));
    });

    it('rejects missing configuration', () => {
        expect(() => generator.generate({})).toThrow();
    });

    it('gives changing geometric observations while retaining the unit-ratio boundary for other tasks', () => {
        const generalFactors = new Set<number>();
        for (let seed = 0; seed < 60; seed++) {
            setSeed(seed);
            const {data: general} = generator.generate({profile: 'geometric'});
            setSeed(seed);
            const {data: observations} = generator.generate({profile: 'geometric-changing'});
            generalFactors.add(general.common);
            expect(observations.common).toBe(general.common === 1 ? 1.5 : general.common);
            expect(observations.terms[2]!.value / observations.terms[1]!.value).toBe(observations.common);
            expect(observations.geometricSum).toEqual(general.geometricSum);
            if (general.common !== 1) expect(observations).toEqual(general);
        }
        expect(generalFactors).toEqual(new Set([0.5, 1, 2, 3]));
    });
});
