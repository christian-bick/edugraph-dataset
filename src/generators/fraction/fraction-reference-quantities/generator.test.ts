import {describe, expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import type {FractionReferenceProfile} from '../../../types/fraction-reference-quantities.ts';
import {isFractionReferenceQuantitiesProblem} from '../../../types/problem-guards/fraction-reference-quantities.ts';
import {FractionReferenceQuantitiesGenerator} from './generator.ts';

const profiles = ['one-whole', 'compare-whole-sizes', 'across-wholes', 'compare-collections'] as const satisfies readonly FractionReferenceProfile[];
const generator = new FractionReferenceQuantitiesGenerator();

describe('FractionReferenceQuantitiesGenerator', () => {
    it.each(profiles)('draws exact and varied reference quantities for %s', profile => {
        const distinct = new Set<string>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile});
            expect(isFractionReferenceQuantitiesProblem(data)).toBe(true);
            expect(data.profile).toBe(profile);
            const {numerator, denominator, quantities} = data;
            const visible = [numerator, denominator, ...quantities.map(quantity => quantity.wholeSize)];
            expect(hasCanonicalRangeWitness(visible, createCanonicalNumericRange(profile === 'across-wholes' ? 100 : 20))).toBe(true);
            for (const quantity of quantities) {
                expect(quantity.wholeSize).toBe(denominator * quantity.partSize);
                expect(quantity.selectedSize).toBe(numerator * quantity.partSize);
                expect(quantity.selectedParts.reduce((total, count) => total + count, 0)).toBe(numerator);
            }
            if (data.profile === 'across-wholes') {
                expect(data.quantities[0].selectedParts).toEqual([denominator, numerator - denominator]);
            } else if (data.profile === 'compare-whole-sizes') {
                expect(data.quantities[0].wholeSize).not.toBe(data.quantities[1].wholeSize);
                expect(data.quantities[0].selectedSize).not.toBe(data.quantities[1].selectedSize);
            } else if (data.profile === 'compare-collections') {
                expect(data.quantities[1].wholeSize).toBe(2 * data.quantities[0].wholeSize);
                expect(data.quantities[1].selectedSize).toBe(2 * data.quantities[0].selectedSize);
            }
            distinct.add(JSON.stringify(data));
            setSeed(seed);
            expect(generator.generate({profile}).data).toEqual(data);
        }
        expect(distinct.size).toBeGreaterThan(7);
    });

    it('requires a valid selected profile', () => {
        expect(() => generator.generate({})).toThrow(GeneratorValidationError);
        expect(() => generator.generate({profile: 'no-whole' as never})).toThrow(GeneratorValidationError);
    });
});
