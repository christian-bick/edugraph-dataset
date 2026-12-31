import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {extractConfig} from '../../../lib/utils.ts';
import {RationalInverseRelationsGeneratorSchema} from './spec.ts';

it('resolves both reversible pairs and the fractional operands in the division calculation', () => {
    expect(extractConfig(RationalInverseRelationsGeneratorSchema, [Area.Addition, Area.Subtraction]).config)
        .toEqual({operation: 'addition'});
    expect(extractConfig(RationalInverseRelationsGeneratorSchema,
        [Area.Multiplication, Area.Division, Scope.FractionDividend, Scope.FractionDivisor]).config)
        .toEqual({operation: 'multiplication'});
});
