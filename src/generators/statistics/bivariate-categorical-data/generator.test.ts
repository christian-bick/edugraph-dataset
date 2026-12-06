import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isBivariateCategoricalDataProblem} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {BivariateCategoricalDataGenerator} from './generator.ts';

it('generates checked mathematical evidence in every profile', () => {
    const generator = new BivariateCategoricalDataGenerator();
    const orientations = new Set<string>();
    const differences = new Set<boolean>();
    const matrices = new Set<string>();
    for (const measure of ['counts', 'relative', 'conditional'] as const) {
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({measure});
            expect(isBivariateCategoricalDataProblem(data)).toBe(true);
            expect(data.rowTotals[0] + data.rowTotals[1]).toBe(data.total);
            expect(data.columnTotals[0] + data.columnTotals[1]).toBe(data.total);
            orientations.add(data.conditional.orientation);
            differences.add(data.conditional.differs);
            matrices.add(data.counts.flat().join(','));
            expect(isBivariateCategoricalDataProblem({...data, total: data.total + 1})).toBe(false);
            expect(isBivariateCategoricalDataProblem({...data, conditional: {...data.conditional,
                proportions: [{numerator: 7, denominator: 11}, data.conditional.proportions[1]]}})).toBe(false);
        }
    }
    expect(orientations).toEqual(new Set(['row', 'column']));
    expect(differences).toEqual(new Set([true, false]));
    expect(matrices.size).toBeGreaterThan(40);
});

it('rejects missing and unrecognized profiles', () => {
    const generator = new BivariateCategoricalDataGenerator();
    expect(() => generator.generate({})).toThrow('measure');
    expect(() => generator.generate({measure: 'unsupported'} as never)).toThrow('measure');
});
