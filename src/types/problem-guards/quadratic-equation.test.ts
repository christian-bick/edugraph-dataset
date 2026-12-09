import {expect, it} from 'vitest';
import type {QuadraticEquationProblem} from '../quadratic-equation-problems.ts';
import {isQuadraticEquationProblem, quadraticSpecialization, squareEquivalences} from './quadratic-equation.ts';

const example: QuadraticEquationProblem = {...quadraticSpecialization(2, -8, 26), givenForm: 'expanded', symbol: 't',
    general: {coefficients: ['a', 'b', 'c'], field: 'complex', leadingNonzero: true, squareRootSymbol: 'w',
        equivalences: squareEquivalences, multiplicities: {zeroDiscriminant: 2, nonzeroDiscriminant: 1}}};

it('distinguishes real and imaginary offsets, normalizes signs and preserves repeated multiplicity', () => {
    const q = (numerator: number, denominator = 1) => ({numerator, denominator});
    expect(example.discriminant).toBe(-144);
    expect(example.roots).toEqual({kind: 'nonreal-pair', multiplicity: 1, center: q(2),
        offset: {coefficient: q(3), radicand: 1}, rationalValues: null});
    expect(quadraticSpecialization(-2, -3, -1).roots).toMatchObject({kind: 'real-pair', rationalValues: [q(-1), q(-1, 2)]});
    expect(quadraticSpecialization(-4, 12, -9).roots).toEqual({kind: 'double-real', value: q(3, 2), multiplicity: 2});
    expect(quadraticSpecialization(1, 0, -72).roots).toMatchObject({kind: 'real-pair', center: q(0),
        offset: {coefficient: q(6), radicand: 2}, rationalValues: null});
    expect(() => quadraticSpecialization(0, 1, 2)).toThrow('nonzero');
    expect(() => quadraticSpecialization(1, Number.MAX_SAFE_INTEGER, 2)).toThrow('exact integer range');
});

it('rejects discrepancies in square data, roots, source form and universal certificate', () => {
    expect(isQuadraticEquationProblem(example)).toBe(true);
    for (const invalid of [null, {...example, symbol: 'a'}, {...example, a: 0}, {...example, a: -0},
        {...example, b: Number.MAX_SAFE_INTEGER}, {...example, givenForm: 'bare-square'}, {...example, givenForm: 'grouped-products'},
        {...example, givenForm: 'unknown'}, {...example, roots: {...example.roots, multiplicity: 7}},
        {...example, discriminant: 144}, {...example, square: {...example.square, q: example.square.h}},
        {...example, general: {...example.general, field: 'real'}}, {...example, general: {...example.general, coefficients: ['a', 'a', 'b']}},
        {...example, general: {...example.general, equivalences: []}},
        {...example, general: {...example.general, multiplicities: {zeroDiscriminant: 1, nonzeroDiscriminant: 1}}}]) {
        expect(isQuadraticEquationProblem(invalid)).toBe(false);
    }
});
