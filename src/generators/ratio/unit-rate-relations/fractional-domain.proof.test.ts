import {expect, it, vi} from 'vitest';
import * as rng from '../../../lib/random.ts';
import {UnitRateRelationsGenerator} from './generator.ts';

it('draws every context and fractional pair with exact division and per-one evidence', () => {
    const contexts = [
        ['speed', 'miles', 'hours'],
        ['length', 'meters', 'meters'],
        ['area', 'square meters', 'liters']
    ];
    const measures = [[1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [5, 4], [3, 2]];
    const generator = new UnitRateRelationsGenerator();
    const draw = vi.spyOn(rng, 'random');
    let sawWholeRate = false;
    let sawFractionalRate = false;

    try {
        for (const [contextIndex, [context, firstUnit, secondUnit]] of contexts.entries()) {
            for (const [firstIndex, [firstNumerator, firstDenominator]] of measures.entries()) {
                for (const [secondIndex, [secondNumerator, secondDenominator]] of measures.entries()) {
                    draw.mockClear()
                        .mockReturnValueOnce((contextIndex + 0.5) / contexts.length)
                        .mockReturnValueOnce((firstIndex + 0.5) / measures.length)
                        .mockReturnValueOnce((secondIndex + 0.5) / measures.length);
                    const {data} = generator.generate({range: 'fractional-operands'});
                    const {unitRate, scaleFactor, scaled} = data;
                    expect(data).toMatchObject({
                        kind: 'unit-rate',
                        context,
                        antecedent: {unit: firstUnit, value: {numerator: firstNumerator, denominator: firstDenominator}},
                        consequent: {unit: secondUnit, value: {numerator: secondNumerator, denominator: secondDenominator}}
                    });
                    expect(unitRate.numerator * firstDenominator * secondNumerator)
                        .toBe(firstNumerator * secondDenominator * unitRate.denominator);
                    expect(scaleFactor).toEqual({numerator: secondDenominator, denominator: secondNumerator});
                    expect(scaled).toEqual({antecedent: unitRate, consequent: {numerator: 1, denominator: 1}});
                    expect(draw).toHaveBeenCalledTimes(3);
                    sawWholeRate ||= unitRate.denominator === 1;
                    sawFractionalRate ||= unitRate.denominator > 1;
                }
            }
        }
        expect(sawWholeRate).toBe(true);
        expect(sawFractionalRate).toBe(true);
    } finally { draw.mockRestore(); }
});
