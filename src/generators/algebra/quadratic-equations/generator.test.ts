import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isQuadraticEquationProblem} from '../../../types/problem-guards/quadratic-equation.ts';
import type {SignedRational} from '../../../types/problems.ts';
import generator from './generator.ts';
import type {QuadraticEquationsGeneratorConfig} from './spec.ts';

const value = (r: SignedRational) => r.numerator / r.denominator;
const profiles = ['square-equivalence', 'general-parameters', 'recognizable-square', 'isolated-square',
    'even-normalized-linear', 'nonsquare-discriminant', 'factorable', 'discriminant-sign', 'negative-discriminant',
    'function-product', 'function-vertex'] as const;

it.each(profiles)('preserves the roots, exact square form and initial mathematical structure for %s', relation => {
    const kinds = new Set<string>(), forms = new Set<string>();
    let nonmonic = false;
    const directions = new Set<number>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(629 * seed + 357);
        const {data} = generator.generate({relation});
        expect(isQuadraticEquationProblem(data)).toBe(true);
        const {a, b, c, roots, square, discriminant} = data;
        nonmonic ||= Math.abs(a) !== 1;
        directions.add(Math.sign(a));
        kinds.add(roots.kind);
        forms.add(data.givenForm);
        expect(discriminant).toBe(b * b - 4 * a * c);
        for (const x of [-2, 0, 3]) {
            const p = (a * x + b) * x + c;
            expect(a * (x - value(square.h)) ** 2 + value(square.k)).toBeCloseTo(p, 9);
            expect((x - value(square.h)) ** 2 - value(square.q)).toBeCloseTo(p / a, 9);
        }
        const center = roots.kind === 'double-real' ? value(roots.value) : value(roots.center);
        const radius = roots.kind === 'double-real' ? 0 : value(roots.offset.coefficient) * Math.sqrt(roots.offset.radicand);
        for (const sign of [-1, 1]) {
            const re = roots.kind === 'nonreal-pair' ? center : center + sign * radius;
            const im = roots.kind === 'nonreal-pair' ? sign * radius : 0;
            expect(a * (re * re - im * im) + b * re + c).toBeCloseTo(0, 8);
            expect((2 * a * re + b) * im).toBeCloseTo(0, 8);
        }
        if (roots.kind !== 'double-real' && roots.rationalValues) {
            expect(value(roots.rationalValues[0])).toBeCloseTo(center - radius, 10);
            expect(value(roots.rationalValues[1])).toBeCloseTo(center + radius, 10);
        }
        if (relation === 'square-equivalence') expect(b).not.toBe(0);
        if (relation === 'function-product' || relation === 'function-vertex') {
            expect(data.functionIdentity).toEqual({domain: 'real', left: 'expanded', right:
                relation === 'function-product' ? 'linear-product' : 'vertex-form'});
            expect(data.givenForm).toBe('expanded');
            if (relation === 'function-product') expect(roots.kind === 'double-real' || roots.rationalValues !== null).toBe(true);
            else {
                expect(b).not.toBe(0);
                const h = value(square.h), k = value(square.k);
                for (const dx of [-2, 0, 3]) expect((a * (h + dx) + b) * (h + dx) + c).toBeCloseTo(a * dx ** 2 + k, 10);
            }
        } else expect(data).not.toHaveProperty('functionIdentity');
        if (relation === 'even-normalized-linear') {
            expect(Number.isInteger(b / (2 * a))).toBe(true);
            expect(roots.kind === 'real-pair' && !roots.rationalValues).toBe(true);
        }
        if (relation === 'nonsquare-discriminant') {
            expect(Number.isInteger(b / (2 * a))).toBe(false);
            expect(roots.kind === 'real-pair' && !roots.rationalValues).toBe(true);
        }
    }
    if (relation === 'recognizable-square') expect(forms).toEqual(new Set(['bare-square']));
    if (relation === 'isolated-square') expect(forms).toEqual(new Set(['scaled-square']));
    if (relation === 'factorable') expect(forms).toEqual(new Set(['grouped-products', 'expanded']));
    if (relation === 'function-product') expect(kinds).toEqual(new Set(['double-real', 'real-pair']));
    if (relation === 'function-vertex') expect(directions).toEqual(new Set([-1, 1]));
    if (relation === 'negative-discriminant') expect(kinds).toEqual(new Set(['nonreal-pair']));
    if (relation === 'discriminant-sign') expect(kinds).toEqual(new Set(['nonreal-pair', 'double-real', 'real-pair']));
    if (relation !== 'recognizable-square') expect(nonmonic).toBe(true);
});

it('replays a seed and rejects absent or unsupported profiles', () => {
    setSeed(519);
    const first = generator.generate({relation: 'factorable'});
    setSeed(519);
    expect(generator.generate({relation: 'factorable'})).toEqual(first);
    expect(() => generator.generate({})).toThrow('relation');
    expect(() => generator.generate({relation: 'other'} as unknown as QuadraticEquationsGeneratorConfig)).toThrow('supported');
});
