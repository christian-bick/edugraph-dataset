import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {evaluateLinearSide, isEquationMethodConstraintsProblem} from '../../../types/problem-guards/equation-method.ts';
import {EquationMethodConstraintsGenerator} from './generator.ts';

const generator = new EquationMethodConstraintsGenerator();

describe('exact linear equation method constraints', () => {
    it('draws both a listed exact root and an off-grid fraction and keeps all calculations consistent', () => {
        const signatures = new Set<string>(), scenarios = new Set<boolean>();
        for (let seed = 0; seed < 180; seed++) {
            setSeed(seed);
            const {data} = generator.generate({});
            expect(isEquationMethodConstraintsProblem(data)).toBe(true);
            const [left, right] = data.sides;
            const {numerator, denominator} = data.exactRoot;
            expect(left.slope * numerator + left.intercept * denominator)
                .toBe(right.slope * numerator + right.intercept * denominator);
            const tested = data.trials.filter(x => evaluateLinearSide(left, x) === evaluateLinearSide(right, x));
            expect(tested).toEqual(denominator === 1 ? [numerator] : []);
            if (tested.length === 0) expect(2 % denominator).not.toBe(0);
            scenarios.add(tested.length > 0);
            signatures.add(JSON.stringify(data));
        }
        expect(scenarios).toEqual(new Set([true, false]));
        expect(signatures.size).toBeGreaterThan(80);
    });

    it('replays seeded constraints exactly and rejects an absent configuration', () => {
        setSeed(12);
        const first = generator.generate({});
        setSeed(12);
        expect(generator.generate({})).toEqual(first);
        expect(() => generator.generate(null as never)).toThrow('Configuration object is missing');
    });

    it('rejects conflicting coefficients, trial inputs or an inexact root', () => {
        const {data} = generator.generate({});
        expect(isEquationMethodConstraintsProblem(null)).toBe(false);
        expect(isEquationMethodConstraintsProblem({...data, graphStep: 1})).toBe(false);
        expect(isEquationMethodConstraintsProblem({...data, sides: [data.sides[0], data.sides[0]]})).toBe(false);
        expect(isEquationMethodConstraintsProblem({...data, trials: [0, 0, 0]})).toBe(false);
        expect(isEquationMethodConstraintsProblem({...data, exactRoot: {numerator: 31, denominator: 1}})).toBe(false);
    });
});
