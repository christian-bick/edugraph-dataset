import {Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {getAcceptedGeneratorProblemTypes} from '../../../lib/type-parser.ts';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {RationalToolCalculationsGeneratorSchema as schema} from './spec.ts';

it('resolves operand count independently of the view-owned tool label', () => {
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    expect(schema.arity[1]([Scope.ThreeOperands])).toBe('three');
    expect(schema.arity[1]([Scope.FourOperands])).toBe('four');
    expect(schema.arity[0]).not.toContain(Scope.Numberline);
    expect(schema.arity[0]).not.toContain(Scope.NumericalCalculator);
    expect(getAcceptedGeneratorProblemTypes('RationalToolCalculationProblem')).toEqual([
        'RationalCalculatorCalculationProblem', 'RationalLineCalculationProblem', 'RationalToolCalculationProblem'
    ]);
});
