import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {ContextualQuadraticFormsGeneratorSchema} from './spec.ts';

it('separates factorization from completing the square and using symmetry', () => {
    const resolve = ContextualQuadraticFormsGeneratorSchema.task[1];
    expect(resolve([Area.AlgebraicFactorization, Area.FunctionZeros])).toBe('zeros');
    expect(resolve([Area.CompletingSquare, Area.FunctionExtrema, Area.FunctionSymmetry])).toBe('vertex');
});
