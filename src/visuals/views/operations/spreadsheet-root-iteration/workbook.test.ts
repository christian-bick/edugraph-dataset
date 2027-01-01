import {expect, it} from 'vitest';
import {bisectSquareRoot, isIrrationalRootSheetInput} from '../../../../types/power-root-method-trace.ts';
import {evaluateRootSheet, fillRootSheetDown, workedRootSheetFormulas} from './workbook.ts';

it('fills relative rows down, retains absolute references, and omits the unused midpoint pair in the final row', () => {
    const rows = workedRootSheetFormulas(6);
    expect(rows.A6).toBe('=IF(D5<$B$1,C5,A5)');
    expect(rows.B10).toBe('=IF(D9<$B$1,B9,C9)');
    expect(rows.C10).toBeUndefined();
    expect(rows.D10).toBeUndefined();
    expect(fillRootSheetDown({A5: '=IF(D4<B$1,C4,$A4)'}, 6).A10).toBe('=IF(D9<B$1,C9,$A9)');
});

it('recalculates every linked row and final bracket for each allowed edited input', () => {
    const formulas = workedRootSheetFormulas(6);
    for (let radicand = 2; radicand <= 99; radicand++) {
        if (!isIrrationalRootSheetInput(radicand)) continue;
        const trace = bisectSquareRoot(radicand, [0, 10], 6);
        const values = evaluateRootSheet(formulas, radicand, 10, 6);
        for (const [index, step] of trace.steps.entries()) {
            const row = index + 4;
            expect(values[`A${row}`]).toBe(step.bracket[0]);
            expect(values[`B${row}`]).toBe(step.bracket[1]);
            expect(values[`C${row}`]).toBe(step.midpoint);
            expect(values[`D${row}`]).toBe(step.square);
        }
        expect([values.A10, values.B10]).toEqual(trace.result);
    }
});

it('calculates from edited formulas and handles cycles, excluded addresses and unsupported syntax', () => {
    const solved = workedRootSheetFormulas(6);
    const changed = evaluateRootSheet({...solved, C4: '=AVERAGE(A4,B4)', D4: '=C4^2'}, 42, 10, 6);
    expect(changed).toEqual(evaluateRootSheet(solved, 42, 10, 6));
    const incomplete = evaluateRootSheet({...solved, A4: '=C4'}, 42, 10, 6);
    expect(incomplete.C4).toBeUndefined();
    expect(incomplete.A10).toBeUndefined();
    expect(evaluateRootSheet({...solved, D4: '=E4'}, 42, 10, 6).D4).toBeUndefined();
    expect(evaluateRootSheet({...solved, D4: '=UNKNOWN(C4)'}, 42, 10, 6).D4).toBeUndefined();
});
