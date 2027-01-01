import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {isNumericalDataProblem} from '../../../types/problem-guards/numerical-data.ts';
import {buildNumericalDataProblem} from '../numerical-data-helpers.ts';
import {numericalDataInput, numericalDataInputCount, numericalRelationSets} from '../numerical-data-inputs.ts';
import {NumericalDataGenerator} from './generator.ts';

it('selects only the two exact mathematical range labels', () => {
    const result = generateWithLabels(new NumericalDataGenerator(), [Area.DataRange, Area.NumericOrder]);
    expect(result?.data.relations[0].kind).toBe('data-range');
    expect(new Set(result?.labels)).toEqual(new Set([Area.DataRange, Area.NumericOrder]));
});

it('checks every literal range source, including tied extrema, negative measurements and zero range', () => {
    const sets = numericalRelationSets.range;
    const cases = {zero: false, negative: false, ties: false, unsorted: false};
    for (let selection = 0; selection < numericalDataInputCount(sets); selection++) {
        const data = buildNumericalDataProblem(numericalDataInput(sets, selection));
        expect(isNumericalDataProblem(data)).toBe(true);
        const proof = data.relations[0];
        expect(proof.kind).toBe('data-range');
        if (proof.kind !== 'data-range') continue;
        const values = data.records.map(row => row.value.numerator / row.value.denominator);
        const least = Math.min(...values), greatest = Math.max(...values);
        expect(proof.minimumRecordIds).toEqual(data.records.filter((_row, index) => values[index] === least).map(row => row.id));
        expect(proof.maximumRecordIds).toEqual(data.records.filter((_row, index) => values[index] === greatest).map(row => row.id));
        expect(proof.subtraction.result.numerator / proof.subtraction.result.denominator).toBe(greatest - least);
        cases.zero ||= greatest === least;
        cases.negative ||= least < 0;
        cases.ties ||= proof.minimumRecordIds.length > 1 || proof.maximumRecordIds.length > 1;
        cases.unsorted ||= data.records.some((row, index) => row.id !== proof.orderedRecordIds[index]);
        for (const broken of [
            {...proof, orderedRecordIds: [...proof.orderedRecordIds].reverse()}, {...proof, minimumRecordIds: []},
            {...proof, maximumRecordIds: []}, {...proof, subtraction: {...proof.subtraction, result: {numerator: -1, denominator: 1}}}
        ]) expect(isNumericalDataProblem({...data, relations: [broken]})).toBe(false);
    }
    expect(Object.values(cases)).toEqual([true, true, true, true]);
});
