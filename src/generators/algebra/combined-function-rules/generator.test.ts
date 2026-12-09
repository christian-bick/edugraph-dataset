import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {FunctionInputInterval, FunctionInputSet, FunctionRuleExpression as Expr} from '../../../types/combined-function-problems.ts';
import {isCombinedFunctionProblem} from '../../../types/problem-guards/combined-function.ts';
import type {ArithmeticOperation, SignedRational} from '../../../types/problems.ts';
import {intersect, preimage} from './domains.ts';
import {CombinedFunctionRulesGenerator} from './generator.ts';

const generator = new CombinedFunctionRulesGenerator();
const q = (numerator: number, denominator = 1): SignedRational => ({numerator, denominator});
const amount = (n: SignedRational) => n.numerator / n.denominator;
function admitted(d: FunctionInputSet, x: number): boolean {
    return d.kind === 'interval' && (d.lower.inclusive ? x >= amount(d.lower.value) : x > amount(d.lower.value))
        && (d.upper.inclusive ? x <= amount(d.upper.value) : x < amount(d.upper.value)) && !d.excluded.some(v => amount(v) === x);
}
const arithmetic: Record<ArithmeticOperation, (a: number, b: number) => number> = {
    addition: (a, b) => a + b, subtraction: (a, b) => a - b, multiplication: (a, b) => a * b, division: (a, b) => a / b
};
function evaluate(e: Expr, x: number): number {
    switch (e.kind) {
        case 'input': return x;
        case 'integer': return e.value;
        case 'binary': return arithmetic[e.operation](evaluate(e.left, x), evaluate(e.right, x));
        case 'square-root': return Math.sqrt(evaluate(e.argument, x));
        case 'exponential': return e.base ** evaluate(e.argument, x);
    }
}
const range = (lo: number, hi: number, includeLo: boolean, includeHi: boolean): FunctionInputInterval =>
    ({kind: 'interval', lower: {value: q(lo), inclusive: includeLo}, upper: {value: q(hi), inclusive: includeHi}, excluded: []});

describe('combined rules over real inputs', () => {
    it.each(['arithmetic', 'composition'] as const)('certifies pointwise arithmetic and ordered composition on every %s draw', profile => {
        const ops = new Set<ArithmeticOperation>(), outerForms = new Set<string>();
        let cancellation = false, decreasing = false, fractional = false, distinctDomains = false;
        for (let seed = 0; seed < 150; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile});
            expect(isCombinedFunctionProblem(data)).toBe(true);
            const {f, g, arithmetic: result, composition} = data;
            ops.add(result.operation);
            outerForms.add(f.rule.kind === 'binary' ? f.rule.operation : f.rule.kind);
            decreasing ||= evaluate(g.rule, 1) < evaluate(g.rule, 0);
            fractional ||= composition.outerPreimage.lower.value.denominator > 1 || composition.outerPreimage.upper.value.denominator > 1;
            for (let x = -6; x <= 6; x += 0.25) {
                const fx = evaluate(f.rule, x), gx = evaluate(g.rule, x);
                const common = admitted(f.domain, x) && admitted(g.domain, x) && (result.operation !== 'division' || gx !== 0);
                const chained = admitted(g.domain, x) && admitted(f.domain, gx);
                expect(admitted(result.domain, x)).toBe(common);
                expect(admitted(composition.outerPreimage, x)).toBe(admitted(f.domain, gx));
                expect(admitted(composition.domain, x)).toBe(chained);
                distinctDomains ||= common !== chained;
                if (common) {
                    expect(evaluate(result.rule, x)).toBeCloseTo(arithmetic[result.operation](fx, gx), 10);
                    if (result.simplified) expect(evaluate(result.simplified, x)).toBeCloseTo(evaluate(result.rule, x), 10);
                }
                if (chained) expect(evaluate(composition.rule, x)).toBeCloseTo(evaluate(f.rule, gx), 10);
            }
            if (result.simplified) {
                cancellation = true;
                const zero = amount(result.denominatorZero!);
                expect(Math.abs(evaluate(g.rule, zero))).toBe(0);
                expect(Number.isFinite(evaluate(result.simplified, zero))).toBe(true);
                expect(admitted(result.domain, zero)).toBe(false);
            }
        }
        expect(ops.size).toBe(4);
        expect(outerForms).toContain('square-root');
        expect(outerForms).toContain('exponential');
        expect(outerForms).toContain('division');
        expect([cancellation, decreasing, fractional, distinctDomains]).toEqual([true, true, true, true]);
    });

    it('reverses endpoint inclusions and pulls holes back exactly through a decreasing inner rule', () => {
        const outer = {...range(-2, 5, false, true), excluded: [q(4)]};
        const input = preimage(outer, q(-2), q(1));
        expect(input).toEqual({kind: 'interval', lower: {value: q(-2), inclusive: true},
            upper: {value: q(3, 2), inclusive: false}, excluded: [q(-3, 2)]});
    });

    it('handles disjoint intervals, singleton intersections, overlapping holes and zero divisors at endpoints', () => {
        const a = range(-3, 1, true, true), b = range(1, 4, true, true);
        expect(intersect(a, b, null)).toEqual(range(1, 1, true, true));
        expect(intersect(a, b, q(1))).toEqual({kind: 'empty'});
        expect(intersect(range(-3, 0, true, true), b, null)).toEqual({kind: 'empty'});
        const holes = {...range(-3, 2, true, true), excluded: [q(-2), q(0)]};
        expect(intersect(holes, {...range(-2, 1, true, true), excluded: [q(0)]}, q(1)))
            .toEqual({...range(-2, 1, false, false), excluded: [q(0)]});
    });

    it('rejects unknown profiles', () => {
        expect(() => generator.generate({profile: 'invalid'} as never)).toThrow('function combination profile');
    });
});
