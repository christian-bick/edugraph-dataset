import {expect, it, vi} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import * as rng from '../../../lib/random.ts';
import {isMultistepRatioProblem} from '../../../types/problem-guards/multistep-ratio.ts';
import {MultistepRatioRelationsGenerator} from './generator.ts';

const recipes = [
    ['cups', 'orange juice', 'cranberry juice'],
    ['cups', 'lemonade', 'iced tea'],
    ['liters', 'apple juice', 'grape juice'],
    ['liters', 'pineapple juice', 'coconut water']
] as const;
const parts = [[1, 2], [2, 3], [2, 5], [3, 4]] as const;
const totals = [6, 7, 8] as const;
const scales = [[1, 2], [2, 3], [6, 5], [5, 4]] as const;
const centeredDraw = (index: number, length: number) => (index + 0.5) / length;

it('draws all 192 recipe frames with exact positive, ratio-equivalent batches', () => {
    const generator = new MultistepRatioRelationsGenerator();
    const draw = vi.spyOn(rng, 'random');
    const range = createCanonicalNumericRange(10);
    let frames = 0;
    try {
        for (const [recipeIndex, [unit, firstIngredient, secondIngredient]] of recipes.entries()) {
            for (const [partsIndex, [firstParts, secondParts]] of parts.entries()) {
                for (const [totalIndex, total] of totals.entries()) {
                    for (const [scaleIndex, [numerator, denominator]] of scales.entries()) {
                        draw.mockClear()
                            .mockReturnValueOnce(centeredDraw(recipeIndex, recipes.length))
                            .mockReturnValueOnce(centeredDraw(partsIndex, parts.length))
                            .mockReturnValueOnce(centeredDraw(totalIndex, totals.length))
                            .mockReturnValueOnce(centeredDraw(scaleIndex, scales.length));
                        const {data} = generator.generate({});
                        expect(draw).toHaveBeenCalledTimes(4);
                        expect(isMultistepRatioProblem(data)).toBe(true);
                        expect(data.unit).toBe(unit);
                        expect(data.firstBatchTotal).toEqual({numerator: total, denominator: 1});
                        expect(data.secondBatchScale).toEqual({numerator, denominator});
                        expect(data.firstBatchUnitPart.numerator * (firstParts + secondParts))
                            .toBe(total * data.firstBatchUnitPart.denominator);
                        expect(data.ingredients.map(({name, parts}) => [name, parts]))
                            .toEqual([[firstIngredient, firstParts], [secondIngredient, secondParts]]);
                        const values = [firstParts, secondParts, firstParts + secondParts, total,
                            total * numerator / denominator, numerator / denominator,
                            data.firstBatchUnitPart.numerator / data.firstBatchUnitPart.denominator];
                        for (const ingredient of data.ingredients) {
                            const {parts, firstBatchAmount: first, secondBatchAmount: second} = ingredient;
                            expect(first.numerator * (firstParts + secondParts)).toBe(parts * total * first.denominator);
                            expect(second.numerator * first.denominator * denominator)
                                .toBe(first.numerator * second.denominator * numerator);
                            values.push(first.numerator / first.denominator, second.numerator / second.denominator);
                        }
                        expect(hasCanonicalRangeWitness(values, range)).toBe(true);
                        frames++;
                    }
                }
            }
        }
        expect(frames).toBe(192);
    } finally {
        draw.mockRestore();
    }
});
