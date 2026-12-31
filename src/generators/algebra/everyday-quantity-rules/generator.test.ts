import {afterEach, describe, expect, it, vi} from 'vitest';
import * as rng from '../../../lib/random.ts';
import {isEverydayQuantityRuleProblem} from '../../../types/problem-guards/everyday-quantity-rule.ts';
import {EverydayQuantityRulesGenerator} from './generator.ts';

afterEach(() => vi.restoreAllMocks());
const generator = new EverydayQuantityRulesGenerator();
const at = (index: number, possibilities: number) => (index + 0.5) / possibilities;

describe('finite everyday quantity rule domain', () => {
    it('produces every ordinary contextual rule with exact positive pairs through 100', () => {
        const draw = vi.spyOn(rng, 'random');
        const seen = new Set<string>();
        for (let context = 0; context < 4; context++) {
            for (let input = 0; input < 3; input++) {
                for (let rate = 0; rate < 3; rate++) {
                    for (let start = 0; start < (context >= 2 ? 11 : 1); start++) {
                        draw.mockReturnValueOnce(at(context, 4)).mockReturnValueOnce(at(input, 3)).mockReturnValueOnce(at(rate, 3));
                        if (context >= 2) draw.mockReturnValueOnce(at(start, 11));
                        const {data} = generator.generate({profile: 'paired-dependence'});
                        expect(isEverydayQuantityRuleProblem(data)).toBe(true);
                        expect(data.scaling).toBeUndefined();
                        expect(data.initialOutput).toBe(context >= 2 ? start + 2 : 0);
                        expect(data.amountPerInput).toBe(rate + 4);
                        expect(data.pairs[0].input).toBe(input + 3);
                        seen.add(JSON.stringify(data));
                    }
                }
            }
        }
        expect(seen.size).toBe(216);
    });

    it('produces every feasible whole-number scaling from a priced or grouped reference pair', () => {
        const draw = vi.spyOn(rng, 'random');
        const seen = new Set<string>();
        for (let context = 0; context < 2; context++) {
            for (let input = 0; input < 3; input++) {
                for (let rate = 0; rate < 3; rate++) {
                    const factors = (input + 3) * (rate + 4) <= 25 ? 2 : 1;
                    for (let index = 0; index < factors; index++) {
                        draw.mockReturnValueOnce(at(context, 2)).mockReturnValueOnce(at(input, 3))
                            .mockReturnValueOnce(at(rate, 3)).mockReturnValueOnce(at(index, factors));
                        const {data} = generator.generate({profile: 'scaling'});
                        expect(isEverydayQuantityRuleProblem(data)).toBe(true);
                        expect(data.initialOutput).toBe(0);
                        expect(data.scaling?.factor).toBe(index + 3);
                        seen.add(JSON.stringify(data));
                    }
                }
            }
        }
        expect(seen.size).toBe(34);
    });

    it('rejects missing and unsupported mathematical profiles', () => {
        expect(() => generator.generate({})).toThrow('Required field "profile"');
        expect(() => generator.generate({profile: 'unknown'} as never)).toThrow('Choose a supported everyday dependence profile.');
    });
});
