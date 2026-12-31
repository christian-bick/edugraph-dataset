import {afterEach, describe, expect, it, vi} from 'vitest';
import * as rng from '../../../lib/random.ts';
import {WholeNumberRepresentationsGenerator} from './generator.ts';

const generator = new WholeNumberRepresentationsGenerator();
const config = {maximum: 1_000_000} as const;

afterEach(() => vi.restoreAllMocks());

describe('WholeNumberRepresentationsGenerator', () => {
    it('rejects missing and unsupported ranges before drawing', () => {
        const random = vi.spyOn(rng, 'random');
        expect(() => generator.generate({})).toThrow('Required field "maximum" is missing');
        expect(() => generator.generate({maximum: 100_000} as never)).toThrow('inclusive upper bound');
        expect(random).not.toHaveBeenCalled();
    });

    it.each([[0, 10_001], [1 - 2 ** -32, 999_999]])('honors draw boundary %s', (draw, expected) => {
        vi.spyOn(rng, 'random').mockReturnValue(draw);
        const [varied, endpoint] = generator.generate(config).data.representations;
        expect(varied.number).toBe(expected);
        expect(varied.sumOperands[0] + varied.sumOperands[1]).toBe(expected);
        expect(varied.placeValues.map(place => place.digit).join('')).toBe(String(expected));
        expect(varied.placeValues.reduce((sum, place) => sum + place.value, 0)).toBe(expected);
        expect(endpoint.number).toBe(1_000_000);
        expect(endpoint.sumOperands).toEqual([999_999, 1]);
        expect(endpoint.placeValues.map(place => place.value)).toEqual([1_000_000, 0, 0, 0, 0, 0, 0]);
    });

    it('draws the varied example deterministically without changing the boundary example', () => {
        rng.setSeed('whole-number-representations');
        const first = generator.generate(config);
        const second = generator.generate(config);
        expect(second.data.representations[0]).not.toEqual(first.data.representations[0]);
        expect(second.data.representations[1]).toEqual(first.data.representations[1]);
        rng.setSeed('whole-number-representations');
        expect(generator.generate(config)).toEqual(first);
    });
});
