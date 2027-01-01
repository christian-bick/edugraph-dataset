import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {isQuadraticEquationProblem} from '../../../types/problem-guards/quadratic-equation.ts';
import generator from './generator.ts';

it('supplies balanced exact real-solution counts for both signs of the leading coefficient', () => {
    const observed = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({relation: 'real-solution-count'});
        const count = data.discriminant > 0 ? 2 : data.discriminant < 0 ? 0 : 1;
        expect(isQuadraticEquationProblem(data)).toBe(true);
        expect(data.givenForm).toBe('expanded');
        expect(data.realSolutionSet).toEqual({domain: 'real', distinctCount: count});
        expect(isQuadraticEquationProblem({...data, realSolutionSet: {domain: 'real', distinctCount: (count + 1) % 3}})).toBe(false);
        observed.add(`${count}/${Math.sign(data.a)}`);
    }
    expect(observed.size).toBe(6);
});

it('selects the real-solution profile only for its mathematical conjunction', () => {
    const labels = [Area.QuadraticFormula, Area.SolutionSet, Scope.RealNumbers];
    expect(generateWithLabels(generator, labels)?.data.realSolutionSet).toBeDefined();
    expect(generateWithLabels(generator, [Area.QuadraticFormula, Area.ComplexNumberStructure])?.data.realSolutionSet).toBeUndefined();
});
