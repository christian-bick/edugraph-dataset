import {afterEach, describe, expect, it, vi} from 'vitest';
import * as rng from '../../../lib/random.ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {fractionProductDomain, fractionProductProfiles, fractionProductUpperBounds} from '../fraction-product-domain.ts';
import {productNumberProfiles} from '../fraction-product-number-profiles.ts';
import {FractionProductRelationsGenerator} from './generator.ts';

afterEach(() => vi.restoreAllMocks());
describe('fraction-product equal-parts relations', () => {
    it.each(fractionProductProfiles)('%s selects only native mathematics inside its resolved range', productProfile => {
        const generator = new FractionProductRelationsGenerator(), random = vi.spyOn(rng, 'random');
        for (const upper of fractionProductUpperBounds('relation', productProfile)) {
            const range = createCanonicalNumericRange(upper), domain = fractionProductDomain('relation', productProfile, range);
            const choices = productNumberProfiles.relation.filter(({value}) => value.shape === productProfile && value.upper === upper);
            for (const {value: numberProfile} of choices) {
                const rows = numberProfile.candidateIndices.map(index => domain[index]!);
                for (const [draw, expected] of [[0, rows[0]!], [1 - Number.EPSILON, rows.at(-1)!]] as const) {
                    for (const material of [0.25, 0.75]) {
                        random.mockReturnValueOnce(draw).mockReturnValueOnce(material);
                        const stub = generator.generate({numberProfile}), data = stub.data;
                        expect(Object.keys(stub)).toEqual(['data']);
                        expect(data.kind).toBe('fraction-product-relation');
                        expect(data.multiplier).toEqual(expected.multiplier);
                        expect(data.quantity).toEqual(expected.quantity);
                        expect(data.partition).not.toHaveProperty('scaledQuantity');
                        expect(data).not.toHaveProperty('weight');
                        expect(data.context).toEqual({material: material < 0.5 ? 'ribbon' : 'rope', measureUnit: 'meter'});
                        const {numerator: a, denominator: b} = data.multiplierValue, {numerator: q, denominator: c} = data.quantityValue;
                        expect(data.product).toEqual({numerator: a * q, denominator: b * c});
                        expect(data.partition).toEqual({equalPartsPerCopy: b, selectedPartCount: a, copyCount: Math.ceil(a / b),
                            availablePartCount: Math.ceil(a / b) * b, onePartValue: {numerator: q, denominator: b * c}});
                        expect(data.equationWitness !== undefined).toBe(!productProfile.startsWith('fraction-partition-'));
                        const maximum = Math.max(a / b, q / c, a * q / (b * c), q / (b * c), a, b, Math.ceil(a / b));
                        expect(maximum).toBeGreaterThan(range.maximumAbove);
                        expect(maximum).toBeLessThanOrEqual(range.max);
                    }
            }
            }
        }
    });

    it('replays exactly and rejects incomplete or infeasible configuration', () => {
        const generator = new FractionProductRelationsGenerator();
        const config = {numberProfile: productNumberProfiles.relation.find(({value}) => value.shape === 'mixed-equation')!.value};
        rng.setSeed(47); const expected = generator.generate(config), state = rng.getRandomState();
        rng.setSeed(47); expect(generator.generate(config)).toEqual(expected); expect(rng.getRandomState()).toBe(state);
        for (const numberProfile of [undefined, {...config.numberProfile, upper: 1000}, {...config.numberProfile, candidateIndices: []}])
            expect(() => generator.generate({numberProfile})).toThrow(/number.?profile/i);
    });
});
