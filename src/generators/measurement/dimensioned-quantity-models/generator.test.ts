import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isDimensionedQuantityModel} from '../../../types/problem-guards/dimensioned-quantity.ts';
import {DimensionedQuantityModelsGenerator} from './generator.ts';

const generator = new DimensionedQuantityModelsGenerator();

it.each([true, false])('draws exact linked physical quantities for multistep = %s', requireMultistep => {
    const kinds = new Set<string>();
    const factors = new Set<number>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({requireMultistep});
        kinds.add(data.kind);
        factors.add(data.recordedUnitsPerModelUnit);
        expect(isDimensionedQuantityModel(data)).toBe(true);
        if (data.kind === 'paint-cost') {
            expect(data.areaSquareMetres / data.coverageSquareMetresPerLitre).toBe(data.paintLitres);
            expect(data.costDollars).toBe(data.paintLitres * data.priceDollarsPerLitre);
        } else {
            expect(data.distanceChargeDollars).toBe(data.distanceKilometres * data.rateDollarsPerKilometre);
            expect(data.fareDollars).toBe(data.fixedChargeDollars + data.distanceChargeDollars);
        }
        setSeed(seed);
        expect(generator.generate({requireMultistep}).data).toEqual(data);
    }
    expect(kinds).toEqual(new Set(['paint-cost', 'trip-fare']));
    expect(factors).toEqual(new Set(requireMultistep ? [100, 1000] : [1, 100, 1000]));
});

it.each([null, {}, {requireMultistep: 'true'}])('rejects a missing or invalid multistep requirement', invalid => {
    expect(() => generator.generate(invalid as never)).toThrow('dimensioned-quantity-models');
});
