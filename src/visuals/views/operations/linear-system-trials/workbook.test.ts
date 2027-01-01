import {expect, it} from 'vitest';
import {calculateLinearTrialSheet, fillLinearTrialSheet, linearTrialSeedFormulas} from './workbook.ts';

it('fills linked formulas down and updates y and the left side after an input edit', () => {
    const first = {a: -2, b: 1, c: 1};
    const second = {a: -4, b: 3, c: 7};
    const seeds = linearTrialSeedFormulas(first, second);
    expect(seeds).toEqual({B2: '=1+2*A2', C2: '=-4*A2+3*B2'});
    const formulas = fillLinearTrialSheet(seeds, 4);
    expect(formulas).toMatchObject({B3: '=1+2*A3', C5: '=-4*A5+3*B5'});
    const before = calculateLinearTrialSheet(['-1', '0', '1', '2'], formulas);
    expect(before[3]).toEqual({x: 2, y: 5, left: 7});
    const after = calculateLinearTrialSheet(['-1', '3', '1', '2'], formulas);
    expect(after[1]).toEqual({x: 3, y: 7, left: 9});
    expect(after[3]).toEqual(before[3]);
});

it('supports fixed references and rejects circular formulas and invalid inputs', () => {
    const formulas = fillLinearTrialSheet({B2: '=$A$2+$A2', C2: '=2*B2'}, 2);
    expect(formulas.B3).toBe('=$A$2+$A3');
    expect(calculateLinearTrialSheet(['1', '2'], formulas)[1]).toEqual({x: 2, y: 3, left: 6});
    expect(calculateLinearTrialSheet(['1'], {B2: '=2*C2', C2: '=B2'})[0]?.left).toBeUndefined();
    expect(calculateLinearTrialSheet([''], {B2: '=2*A2', C2: '=B2'})[0]?.left).toBeUndefined();
});
