import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isEventTable, tableEventCell} from '../../../types/problem-guards/categorical-event-sample.ts';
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

it.each(['independence','conditional-estimate'] as const)('certifies the finite draw and both subgroup directions for %s', measure => {
    const generator = new BivariateCategoricalDataGenerator();
    const states = new Set<boolean>(), directions = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({measure});
        setSeed(seed);
        expect(generator.generate({measure}).data).toEqual(data);
        expect(isEventTable(data)).toBe(true);
        const sample = data.eventSample!;
        const [r,c] = tableEventCell(data,sample.group);
        const joint = data.counts[r][c], row = data.rowTotals[r], col = data.columnTotals[c];
        expect(sample.jointProbability.numerator*data.total).toBe(joint*sample.jointProbability.denominator);
        expect(sample.productOfMarginals.numerator*data.total**2).toBe(row*col*sample.productOfMarginals.denominator);
        expect(sample.independent).toBe(joint*data.total === row*col);
        expect(sample.independent).toBe(!data.conditional.differs);
        const p = data.conditional.proportions[sample.group];
        expect(p.numerator*(data.conditional.orientation === 'row' ? row : col)).toBe(joint*p.denominator);
        states.add(sample.independent);
        directions.add(data.conditional.orientation+'-'+sample.group);
    }
    expect(states).toEqual(new Set([true,false]));
    expect(directions).toEqual(new Set(['row-0','row-1','column-0','column-1']));
});
