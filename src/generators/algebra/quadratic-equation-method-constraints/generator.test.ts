import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isQuadraticEquationMethodConstraintsProblem} from '../../../types/problem-guards/quadratic-equation-method-constraints.ts';
import {QuadraticEquationMethodConstraintsGenerator} from './generator.ts';

const generator = new QuadraticEquationMethodConstraintsGenerator();
it('provides either exactly attainable integer trials or an off-grid irrational pair', () => {
    const types = new Set<string>(), examples = new Set<string>();
    for (let seed = 0; seed < 144; seed++) {
        setSeed(seed);
        const {data} = generator.generate({});
        expect(isQuadraticEquationMethodConstraintsProblem(data)).toBe(true);
        const [left, right] = data.sides;
        expect(left.square - right.square).toBe(1);
        expect(left.slope - right.slope + 2 * data.center).toBe(0);
        expect(left.intercept - right.intercept).toBe(data.center ** 2 - data.level);
        const matches = data.trialRows.filter(row => row.f === row.g).map(row => row.x);
        if (data.roots.kind === 'integer-pair') expect(matches).toEqual([...data.roots.inputs]);
        else {
            expect(matches).toEqual([]);
            for (const [index, [lo, hi]] of data.roots.graphIntervals.entries()) {
                const exact = data.center + (index === 0 ? -1 : 1) * Math.sqrt(data.level);
                expect(exact).toBeGreaterThan(lo);
                expect(exact).toBeLessThan(hi);
                expect(hi - lo).toBe(0.5);
            }
        }
        types.add(data.roots.kind);
        examples.add(JSON.stringify(data));
    }
    expect(types).toEqual(new Set(['integer-pair', 'irrational-pair']));
    expect(examples.size).toBeGreaterThan(85);
});

it('replays its exact draw and rejects absent configuration or contradictory math', () => {
    setSeed(64);
    const first = generator.generate({});
    setSeed(64);
    expect(generator.generate({})).toEqual(first);
    expect(() => generator.generate(null as never)).toThrow('Configuration');
    expect(isQuadraticEquationMethodConstraintsProblem({...first.data, level: first.data.level + 1})).toBe(false);
    expect(isQuadraticEquationMethodConstraintsProblem({...first.data, trialRows: []})).toBe(false);
    expect(isQuadraticEquationMethodConstraintsProblem({...first.data, roots: {kind: 'integer-pair', inputs: [0, 0]}})).toBe(false);
});
