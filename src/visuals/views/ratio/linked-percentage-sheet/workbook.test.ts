import {expect, it} from 'vitest';
import {MultistepPercentRelationsGenerator} from '../../../../generators/ratio/multistep-percent-relations/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import {calculatePercentageCell, percentageWorkbook, workedPercentageFormulas} from './workbook.ts';

const generator = new MultistepPercentRelationsGenerator();

it('preserves the original principal throughout simple interest and uses the previous result for linked changes', () => {
    for (let seed = 0; seed < 35; seed++) {
        setSeed(seed);
        const simple = generator.generate({profile: 'simple-interest'}).data;
        if (simple.kind !== 'simple-interest') throw Error('Expected simple interest.');
        const {workbook: fixed} = percentageWorkbook(simple);
        const fixedFormulas = workedPercentageFormulas(fixed);
        expect(fixedFormulas.A3).toBe('=A2');
        expect(calculatePercentageCell('C3', fixed, fixedFormulas)).toEqual(simple.totalInterest);
        expect(calculatePercentageCell('D3', fixed, fixedFormulas)).toEqual(simple.finalBalance);

        setSeed(seed);
        const linked = generator.generate({profile: 'linked-percent-adjustments'}).data;
        if (linked.kind !== 'linked-percent-adjustments') throw Error('Expected chained adjustments.');
        const {workbook: chained} = percentageWorkbook(linked);
        const chainedFormulas = workedPercentageFormulas(chained);
        expect(chainedFormulas.A3).toBe('=D2');
        expect(calculatePercentageCell('D3', chained, chainedFormulas)).toEqual(linked.second.result);
    }
});

it('leaves empty, unsupported and circular formulas unresolved', () => {
    const data = generator.generate({profile: 'simple-interest'}).data;
    if (data.kind !== 'simple-interest') throw Error('Expected simple interest.');
    const {workbook} = percentageWorkbook(data);
    expect(calculatePercentageCell('D3', workbook, {})).toBeUndefined();
    expect(calculatePercentageCell('D3', workbook, {D3: '=OTHER(A2)'})).toBeUndefined();
    expect(calculatePercentageCell('D3', workbook, {D3: '=C3', C3: '=D3'})).toBeUndefined();
    expect(calculatePercentageCell('D3', workbook, {D3: '=A2 − A2'})).toEqual({numerator: 0, denominator: 1});
});
