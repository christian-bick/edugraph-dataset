import {expect, it} from 'vitest';
import {buildArithmeticInverseCheck, isArithmeticInverseCheckProblem} from './arithmetic-inverse-check.ts';

it.each([
    ['addition', [26, 22], 49, 'subtraction', 27],
    ['subtraction', [48, 22], 25, 'addition', 47],
    ['multiplication', [11, 6], 72, 'division', 12],
    ['division', [66, 6], 10, 'multiplication', 60]
] as const)('builds the exact %s check of an incorrect candidate', (operation, operands, candidate, inverse, result) => {
    const data = buildArithmeticInverseCheck(operation, operands, candidate);
    expect(isArithmeticInverseCheckProblem(data)).toBe(true);
    expect(data?.inverse).toEqual({operation: inverse, operands: [candidate, operands[1]], result});
});

const valid = buildArithmeticInverseCheck('multiplication', [11, 6], 66)!;

it.each([
    null, [], {}, {...valid, kind: 'different'}, {...valid, operation: 'power'}, {...valid, operands: []},
    {...valid, operands: [11, ]}, {...valid, operands: [11, 0]}, {...valid, candidate: 65},
    {...valid, candidate: -66}, {...valid, inverse: null}, {...valid, inverse: {...valid.inverse, operation: 'multiplication'}},
    {...valid, inverse: {...valid.inverse, result: 12}}, {...valid, inverse: {...valid.inverse, operands: [6, 66]}},
    {...valid, inverse: {...valid.inverse, operands: [66, 6, 1]}}
])('rejects malformed or inexact check %#', value => {
    expect(isArithmeticInverseCheckProblem(value)).toBe(false);
});

it('rejects a nonpositive candidate or noninteger calculation', () => {
    expect(buildArithmeticInverseCheck('division', [67, 6], 11)).toBeUndefined();
    expect(buildArithmeticInverseCheck('multiplication', [11, 6], 65)).toBeUndefined();
    expect(buildArithmeticInverseCheck('addition', [26, 22], 22)).toBeUndefined();
    expect(buildArithmeticInverseCheck('subtraction', [48, 22], 0)).toBeUndefined();
    expect(buildArithmeticInverseCheck('division', [66, 0], 11)).toBeUndefined();
});
