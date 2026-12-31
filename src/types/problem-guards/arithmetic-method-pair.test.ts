import {describe, expect, it} from 'vitest';
import type {ArithmeticMethodPairProblem, ArithmeticOperation, NumericalExpressionNode} from '../problems.ts';
import {isArithmeticMethodPairProblem} from './arithmetic-method-pair.ts';

const number = (value: number): NumericalExpressionNode => ({kind: 'number', value});

function operation(kind: ArithmeticOperation, left: number | NumericalExpressionNode,
    right: number | NumericalExpressionNode, value: number): NumericalExpressionNode {
    return {kind: 'operation', operation: kind, left: typeof left === 'number' ? number(left) : left,
        right: typeof right === 'number' ? number(right) : right, value};
}

const [split, compensated] = ([
    {
        kind: 'place-value-sums',
        rewrites: [operation('addition', 70, 8, 78), operation('addition', 20, 9, 29)],
        expression: operation('addition', operation('addition', 70, 20, 90), operation('addition', 8, 9, 17), 107)
    },
    {
        kind: 'round-and-compensate',
        rewrites: [operation('subtraction', 30, 1, 29)],
        expression: operation('subtraction', operation('addition', 78, 30, 108), 1, 107)
    }
] as const) satisfies ArithmeticMethodPairProblem['methods'];

const problem: ArithmeticMethodPairProblem = {
    kind: 'arithmetic-method-pair', operation: 'addition', operands: [78, 29], result: 107, methods: [split, compensated]
};

describe('isArithmeticMethodPairProblem', () => {
    it('accepts two arithmetically exact mathematical witnesses of the original arithmetic', () => {
        expect(isArithmeticMethodPairProblem(problem)).toBe(true);
    });

    it('rejects an incorrect original result, invalid profile, identical methods and sparse operands', () => {
        for (const bad of [{...problem, result: 106}, {...problem, operation: 'unknown'}, {...problem, methods: [split, split]},
            {...problem, operands: new Array(2)}, {...problem, operands: [78, 0]}, {...problem, methods: [split]}]) {
            expect(isArithmeticMethodPairProblem(bad)).toBe(false);
        }
    });

    it('rejects individually valid calculations that are not the announced rewrite of the original problem', () => {
        const wrongBridge = {...compensated, expression: operation('subtraction', operation('addition', 79, 30, 109), 2, 107)};
        const wrongPartition = {...split, rewrites: [operation('addition', 60, 18, 78), split.rewrites[1]]};
        expect(isArithmeticMethodPairProblem({...problem, methods: [split, wrongBridge]})).toBe(false);
        expect(isArithmeticMethodPairProblem({...problem, methods: [wrongPartition, compensated]})).toBe(false);
    });

    it('rejects inconsistent arithmetic node values, fractional intermediates and missing rewrites', () => {
        const wrong = {...compensated, expression: operation('subtraction', operation('addition', 78, 30, 109), 2, 107)};
        const fractional = {...compensated, rewrites: [operation('subtraction', 29.5, 0.5, 29)]};
        expect(isArithmeticMethodPairProblem({...problem, methods: [split, wrong]})).toBe(false);
        expect(isArithmeticMethodPairProblem({...problem, methods: [split, fractional]})).toBe(false);
        expect(isArithmeticMethodPairProblem({...problem, methods: [split, {...compensated, rewrites: []}]})).toBe(false);
    });
});
