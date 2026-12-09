import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {ComplexConjugateRelationsGeneratorSchema} from './spec.ts';

it('keeps conjugate, modulus and quotient distinct', () => {
    const resolve = ComplexConjugateRelationsGeneratorSchema.operation[1];
    expect(resolve([])).toBe('conjugate');
    expect(resolve([Area.ComplexModulus])).toBe('modulus');
    expect(resolve([Area.Division])).toBe('quotient');
});
