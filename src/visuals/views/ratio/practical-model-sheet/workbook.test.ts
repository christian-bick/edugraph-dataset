import {expect, it} from 'vitest';
import type {PracticalFunctionAssignmentProblem} from '../../../../types/problems.ts';
import {calculateModelValue, practicalModelWorkbook} from './workbook.ts';

const data: PracticalFunctionAssignmentProblem = {
    kind: 'practical-function-assignment', model: 'affine', coefficient: 6, intercept: 8, inputs: [2, 4, 6]
};

it('evaluates sheet formulas with exact arithmetic, including absolute references and precedence', () => {
    const calculate = (formula: string, input = '2') => calculateModelValue(formula, '2', input, data);
    expect(calculate('= $D$2 * a2 + $D$3')).toEqual({numerator: 20, denominator: 1});
    expect(calculate('=D3+A2*D2', '3')).toEqual({numerator: 26, denominator: 1});
    expect(calculate('=A2/D2')).toEqual({numerator: 1, denominator: 3});
    expect(calculate('=A2')).toEqual({numerator: 2, denominator: 1});
    expect(calculate('=A2/0')).toBeUndefined();
    expect(calculate('=A3*D2')).toBeUndefined();
    expect(calculate('=20')).toBeUndefined();
    expect(calculate('=D2*A2+')).toBeUndefined();
    expect(calculate('=D2*A2', '')).toBeUndefined();
});

it('fills each model with the correct outputs and keeps the response in its contextual unit', () => {
    const affine = practicalModelWorkbook(data);
    expect(affine.rows.map(({result}) => result.numerator)).toEqual([20, 32, 44]);
    expect(affine.unit).toBe('euros');
    const direct = practicalModelWorkbook({...data, model: 'direct', intercept: 0});
    expect(direct.rows.map(({result}) => result.numerator)).toEqual([12, 24, 36]);
    expect(direct.unit).toBe('notebooks');
    const inverse = practicalModelWorkbook({...data, model: 'inverse', intercept: 0, coefficient: 24});
    expect(inverse.rows.map(({result}) => result.numerator)).toEqual([12, 6, 4]);
    expect(inverse.unit).toBe('hours');
});
