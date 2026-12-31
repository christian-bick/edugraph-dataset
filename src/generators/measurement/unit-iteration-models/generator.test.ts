import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isRepeatedUnitModel} from '../../../types/problem-guards/repeated-unit-model.ts';
import {UnitIterationModelsGenerator} from './generator.ts';

it.each(['length', 'area', 'volume'] as const)('binds the %s array and scale to the exact standard measure', dimension => {
    const generator = new UnitIterationModelsGenerator();
    const counts = new Set<number>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({dimension});
        expect(data.dimension).toBe(dimension);
        expect(isRepeatedUnitModel(data)).toBe(true);
        expect(data.count).toBe(data.rows * data.columns * data.layers);
        expect(data.measure).toBe(data.count * data.unitSize);
        counts.add(data.count);
        setSeed(seed);
        expect(generator.generate({dimension}).data).toEqual(data);
    }
    expect(counts.size).toBeGreaterThanOrEqual(4);
});

it('rejects an absent model or an inconsistent scale result', () => {
    const generator = new UnitIterationModelsGenerator();
    expect(() => generator.generate({})).toThrow('Required field "dimension"');
    expect(() => generator.generate({dimension: 'mass'} as never)).toThrow('iteration model');
    const {data} = generator.generate({dimension: 'volume'});
    expect(isRepeatedUnitModel({...data, measure: data.measure + 1})).toBe(false);
});
