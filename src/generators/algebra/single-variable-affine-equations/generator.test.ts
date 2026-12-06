import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isSingleVariableAffineProblem} from '../../../types/problem-guards/grade-08-affine.ts';
import {compareAffineScalars, addAffineScalars, multiplyAffineScalars} from '../../../types/problem-guards/algebra-affine.ts';
import type {AffineEquationSyntax} from '../../../types/grade-08-equations.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {affineCoefficients, SingleVariableAffineEquationsGenerator} from './generator.ts';

function isSolution({left, right}: AffineEquationSyntax, x: number): boolean {
    const [a, b] = affineCoefficients(left);
    const [c, d] = affineCoefficients(right);
    const value = makeSignedRational(x, 1);
    return compareAffineScalars(addAffineScalars(multiplyAffineScalars(a, value), b), addAffineScalars(multiplyAffineScalars(c, value), d)) === 0;
}

describe('general one-variable affine equations', () => {
    const generator = new SingleVariableAffineEquationsGenerator();

    it.each(['construct', 'classify'] as const)('supports all three solution classes for %s', profile => {
        const kinds = new Set();
        for (let seed = 0; seed < 150; seed++) {
            setSeed(seed);
            const shape = seed % 2 === 0 ? 'one' : 'both';
            const {data} = generator.generate({profile, shape, rewrite: 'none'});
            expect(isSingleVariableAffineProblem(data)).toBe(true);
            kinds.add(data.solution.kind);
            if (profile === 'classify') {
                expect(data.equation.left).toMatchObject({kind: 'sum', terms: [{kind: 'product'}, {kind: 'constant'}]});
                expect(data.equation.right.kind === 'sum').toBe(shape === 'both');
                expect(data.reductions.slice(0, 2).map(step => step.kind)).toEqual(['distribute', 'collect']);
                expect(data.equation.left).not.toEqual(data.equation.right);
            }
            for (const x of [-10, -1, 0, 1, 10]) {
                for (const reduction of data.reductions) expect(isSolution(reduction.equation, x)).toBe(isSolution(data.equation, x));
                if (data.solution.kind !== 'one') expect(isSolution(data.equation, x)).toBe(data.solution.kind === 'all');
            }
        }
        expect(kinds).toEqual(new Set(['one', 'all', 'none']));
    });

    it.each(['one', 'both'] as const)('executes each exact rewrite variant with %s composite sides', shape => {
        for (const rewrite of ['none', 'distribute', 'collect', 'both'] as const) {
            for (let seed = 0; seed < 40; seed++) {
                setSeed(seed);
                const {data} = generator.generate({profile: 'solve', shape, rewrite});
                expect(isSingleVariableAffineProblem(data)).toBe(true);
                expect(data.equation.right.kind === 'sum').toBe(shape === 'both');
                expect(data.solution.kind).toBe('one');
                expect(data.substitution?.left).toEqual(data.substitution?.right);
                const steps = data.reductions.map(step => step.kind);
                expect(steps.includes('distribute')).toBe(rewrite === 'distribute' || rewrite === 'both');
                expect(steps.includes('collect')).toBe(rewrite === 'collect' || rewrite === 'both');
            }
        }
    });

    it('rejects solving with an unrestricted original statement shape', () => {
        expect(() => generator.generate({profile: 'solve', shape: 'unrestricted', rewrite: 'none'})).toThrow('Incompatible');
    });
});
