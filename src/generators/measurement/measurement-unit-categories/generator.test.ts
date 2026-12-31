import {afterEach, describe, expect, it, vi} from 'vitest';
import * as rng from '../../../lib/random.ts';
import {isStandardUnitCategoryProblem} from '../../../types/problem-guards/standard-unit-category.ts';
import {type StandardUnitCategory, standardUnitsByCategory} from '../../../types/standard-unit-categories.ts';
import {MeasurementUnitCategoriesGenerator} from './generator.ts';

const generator = new MeasurementUnitCategoriesGenerator();
const categories = Object.keys(standardUnitsByCategory) as StandardUnitCategory[];

afterEach(() => vi.restoreAllMocks());

describe('standard unit category domain', () => {
    it.each(categories)('covers all counts and mixed candidate sets for %s', category => {
        const otherCategories = categories.filter(group => group !== category);
        const combinations = otherCategories.reduce<number[][]>((rows, group) =>
            rows.flatMap(row => standardUnitsByCategory[group].map((_, index) => [...row, index])), [[]]);
        const draw = vi.spyOn(rng, 'random');
        const seen = new Set<string>();
        for (let value = 6; value <= 9; value++) {
            for (const indices of combinations) {
                draw.mockReturnValueOnce((value - 6 + 0.5) / 4);
                for (const [index, group] of otherCategories.entries()) {
                    draw.mockReturnValueOnce((indices[index]! + 0.5) / standardUnitsByCategory[group].length);
                }
                const {data} = generator.generate({category});
                expect(isStandardUnitCategoryProblem(data)).toBe(true);
                expect(data.category).toBe(category);
                expect(data.value).toBe(value);
                seen.add(JSON.stringify(data));
            }
        }
        expect(seen.size).toBe(4 * combinations.length);
        expect(draw).toHaveBeenCalledTimes(5 * seen.size);
    });

    it('replays the same bank and count at the same seed', () => {
        rng.setSeed('standard-units');
        const result = generator.generate({category: 'capacity'});
        rng.setSeed('standard-units');
        expect(generator.generate({category: 'capacity'})).toEqual(result);
    });

    it('rejects missing and unsupported quantity categories', () => {
        expect(() => generator.generate({})).toThrow('Required field "category"');
        for (const category of ['temperature', 'constructor', '__proto__']) {
            expect(() => generator.generate({category} as never)).toThrow('Choose a supported standard unit category.');
        }
    });
});
