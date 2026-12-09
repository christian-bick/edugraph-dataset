import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {affineCoefficients, isSingleVariableAffineProblem} from '../../../types/problem-guards/single-variable-affine-equation.ts';
import {compareAffineScalars, addAffineScalars, multiplyAffineScalars} from '../../../types/problem-guards/algebra-affine.ts';
import type {AffineEquationExpression, AffineEquationSyntax} from '../../../types/equations-and-slope.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {SingleVariableAffineEquationsGenerator} from './generator.ts';

function isSolution({left, right}: AffineEquationSyntax, x: number): boolean {
    const [a, b] = affineCoefficients(left);
    const [c, d] = affineCoefficients(right);
    const value = makeSignedRational(x, 1);
    return compareAffineScalars(addAffineScalars(multiplyAffineScalars(a, value), b), addAffineScalars(multiplyAffineScalars(c, value), d)) === 0;
}

function denominators(expression: AffineEquationExpression): number[] {
    if (expression.kind === 'sum') return expression.terms.flatMap(denominators);
    if (expression.kind === 'product') return [expression.factor.denominator, ...denominators(expression.expression)];
    return [expression.coefficient.denominator];
}

describe('general one-variable affine equations', () => {
    const generator = new SingleVariableAffineEquationsGenerator();

    it('supplies a checked candidate and a nonzero division step for every method-justification draw', () => {
        const shapes = new Set<string>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const config = {profile: 'reason', shape: 'unrestricted', rewrite: 'none'} as const;
            const {data} = generator.generate(config);
            expect(isSingleVariableAffineProblem(data)).toBe(true);
            expect(data.profile).toBe('solve');
            expect(data.solution.kind).toBe('one');
            expect(data.substitution?.comparison.truth).toBe(true);
            const steps = data.reductions.map(step => step.kind);
            expect(steps).toEqual(data.shape === 'one' ? ['subtract-constant', 'divide-by-coefficient']
                : ['subtract-variable-term', 'subtract-constant', 'divide-by-coefficient']);
            expect(data.reductions.at(-1)?.operand?.numerator).not.toBe(0);
            shapes.add(data.shape);
            setSeed(seed);
            expect(generator.generate(config).data).toEqual(data);
        }
        expect(shapes).toEqual(new Set(['one', 'both']));
        expect(() => generator.generate({profile: 'reason', shape: 'unrestricted', rewrite: 'collect'})).toThrow('Incompatible');
    });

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
        let sawMixedDenominators = false;
        for (const rewrite of ['none', 'distribute', 'collect', 'both'] as const) {
            for (let seed = 0; seed < 40; seed++) {
                setSeed(seed);
                const {data} = generator.generate({profile: 'solve', shape, rewrite});
                expect(isSingleVariableAffineProblem(data)).toBe(true);
                expect(data.equation.right.kind === 'sum').toBe(shape === 'both');
                expect(data.solution.kind).toBe('one');
                expect(data.substitution?.comparison.truth).toBe(true);
                expect(data.substitution?.left.replacements.length).toBeGreaterThan(0);
                if (shape === 'both') expect(data.substitution?.right.replacements.length).toBeGreaterThan(0);
                const nonintegral = [...denominators(data.equation.left), ...denominators(data.equation.right)].filter(value => value > 1);
                sawMixedDenominators ||= new Set(nonintegral).size > 1;
                const steps = data.reductions.map(step => step.kind);
                expect(steps.includes('distribute')).toBe(rewrite === 'distribute' || rewrite === 'both');
                expect(steps.includes('collect')).toBe(rewrite === 'collect' || rewrite === 'both');
            }
        }
        expect(sawMixedDenominators).toBe(true);
    });

    it('rejects a wrong root, corrupted substitution and invalid transformation evidence', () => {
        setSeed(42);
        const {data} = generator.generate({profile: 'solve', shape: 'both', rewrite: 'both'});
        const witness = data.substitution!;
        expect(isSingleVariableAffineProblem(data)).toBe(true);
        expect(isSingleVariableAffineProblem({...data, solution: {kind: 'one', value: makeSignedRational(99, 1)}})).toBe(false);
        expect(isSingleVariableAffineProblem({...data, substitution: {...witness, comparison: {...witness.comparison, truth: false}}})).toBe(false);
        expect(isSingleVariableAffineProblem({...data, substitution: {...witness, left: {...witness.left, replacements: []}}})).toBe(false);
        const [first, ...rest] = data.reductions;
        expect(isSingleVariableAffineProblem({...data, reductions: [{...first!, kind: 'collect'}, ...rest]})).toBe(false);
        const dividing = data.reductions.find(step => step.kind === 'divide-by-coefficient')!;
        expect(isSingleVariableAffineProblem({...data, reductions: data.reductions.map(step =>
            step === dividing ? {...step, operand: makeSignedRational(0, 1)} : step)})).toBe(false);
    });

    it('rejects solving with an unrestricted original statement shape', () => {
        expect(() => generator.generate({profile: 'solve', shape: 'unrestricted', rewrite: 'none'})).toThrow('Incompatible');
    });
});
