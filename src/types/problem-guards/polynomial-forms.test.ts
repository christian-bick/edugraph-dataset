import {expect, it} from 'vitest';
import type {PolynomialFormsProblem} from '../polynomial-form-problems.ts';
import {isPolynomialFormsProblem} from './polynomial-forms.ts';
import {polynomialIdentity} from './polynomial-identity.ts';

const example: PolynomialFormsProblem = {domain: 'real', sourceForm: 'factored', symbol: 't', leadingCoefficient: 1,
    factors: [{kind: 'linear', root: -1, multiplicity: 2},
        {kind: 'positive-quadratic', linear: 0, constant: 1, discriminant: -4, multiplicity: 1}],
    coefficients: [1, 2, 2, 2, 1], realZeros: [-1], identity: polynomialIdentity([1, 1], [1, 1, 1, 1]),
    structuralRewrite: {kind: 'product-expansion'}, integerConsequence: {kind: 'factor-divisibility', specialization: null}};

it('checks exact factorization and distinct roots independently of which form is given', () => {
    expect(isPolynomialFormsProblem(example)).toBe(true);
    expect(isPolynomialFormsProblem({...example, sourceForm: 'expanded'})).toBe(true);
    for (const invalid of [null, {...example, symbol: 'n'}, {...example, domain: 'complex'},
        {...example, sourceForm: 'unknown'}, {...example, leadingCoefficient: 0},
        {...example, factors: []}, {...example, factors: new Array(2)},
        {...example, factors: [{kind: 'linear', root: 1.5, multiplicity: 1}]},
        {...example, factors: [{...example.factors[0], multiplicity: 0}]},
        {...example, factors: [{...example.factors[1], discriminant: 1}]},
        {...example, factors: [{...example.factors[1], discriminant: -7}]},
        {...example, coefficients: [1, 2, 0, 2, 1]}, {...example, coefficients: [0]},
        {...example, realZeros: []}, {...example, realZeros: [-1, -1]}, {...example, realZeros: [1]},
        {...example, identity: {...example.identity, partialProducts: []}}, {...example, identity: {...example.identity, right: [3, 5]}},
        {...example, structuralRewrite: {kind: 'binomial-square', first: [1], second: [0, 1]}},
        {...example, structuralRewrite: {kind: 'difference-of-squares', first: [2], second: [1]}},
        {...example, integerConsequence: {kind: 'perfect-square', specialization: null}},
        {...example, integerConsequence: {kind: 'factor-divisibility', specialization: {input: 0, left: 1, right: 1, value: -7}}},
        {...example, integerConsequence: {kind: 'factor-divisibility', specialization: {input: -1, left: 0, right: 0, value: 0}}},
        {...example, factors: [{kind: 'linear', root: 1, multiplicity: 1}, {kind: 'linear', root: 1, multiplicity: 1}],
            coefficients: [1, -2, 1], realZeros: [1]},
        {...example, factors: [{kind: 'linear', root: Number.MAX_SAFE_INTEGER, multiplicity: 2}],
            coefficients: [1, 2, 1], realZeros: [Number.MAX_SAFE_INTEGER]}]) {
        expect(isPolynomialFormsProblem(invalid)).toBe(false);
    }
});
