import {expect, it} from 'vitest';
import {FunctionIntervalRateRelationsGenerator} from '../../../../generators/algebra/function-interval-rate-relations/generator.ts';
import {changeRows, rateWorksheet, readRateFormula, readValueFormula} from './worksheet.ts';

it('recalculates the authored formulas and leaves invalid or incomplete inputs empty', () => {
    const {data} = new FunctionIntervalRateRelationsGenerator().generate({estimated: false, quadratic: true});
    const sheet = rateWorksheet(data);
    const values = Object.fromEntries(changeRows.map(row => [row, readValueFormula(sheet.valueFormula(row), sheet.inputs)]));
    for (const row of changeRows) expect(values[row]).toBe(data.table[sheet.inputs[row]]!.y);
    const first = readRateFormula(sheet.rateFormula('3'), sheet.inputs, values);
    const second = readRateFormula(sheet.rateFormula('4'), sheet.inputs, values);
    expect(first).toBeDefined();
    expect(second).toBeDefined();
    expect((first! + second!) / 2).toBe(data.rate);
    expect(readValueFormula('=(D4-2)^2+3', sheet.inputs)).toBeUndefined();
    expect(readRateFormula('=(B4-B3)/(A3-A4)', sheet.inputs, values)).toBeUndefined();
    expect(readRateFormula(sheet.rateFormula('4'), sheet.inputs, {})).toBeUndefined();
});
