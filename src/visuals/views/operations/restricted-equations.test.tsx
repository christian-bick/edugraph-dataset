import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {RestrictedDomainEquationsGenerator} from '../../../generators/algebra/restricted-domain-equations/generator.ts';
import {isRestrictedDomainEquation, radicalEquation, rationalEquation} from '../../../types/problem-guards/restricted-domain-equation.ts';
import type {RestrictedDomainEquationProblem} from '../../../types/restricted-domain-equation-problems.ts';
import {ExtraneousSolutionExample, RestrictedEquationSolve} from './restricted-equations.tsx';

setSeed(110);
const generator = new RestrictedDomainEquationsGenerator();
const {data: rational} = generator.generate({relation: 'denominator-example'});
const {data: radical} = generator.generate({relation: 'squaring-example'});
const rationalCase = rationalEquation([5, -4, 1], [1], 2, true, [2, 2]);
const squareCase = radicalEquation(2, [3, 2], [0, 1], 2, [-1, 3]);
const cubeCase = radicalEquation(3, [0, 1], [-2], 1, [-8]);
const fourthCase = radicalEquation(4, [0, 1], [-2], 1, [16]);

it.each([
    {data: {...rational, solve: rationalCase}, method: 'multiply both sides', answer: '∅', check: 'is undefined'},
    {data: {...radical, solve: squareCase}, method: 'Square both sides', answer: '{ 3 }', check: 'Reject it.'},
    {data: {...radical, solve: cubeCase}, method: 'Cube both sides', answer: '{ −8 }', check: 'every real x'},
    {data: {...radical, solve: fourthCase}, method: 'fourth power', answer: '∅', check: 'Reject it.'}
])('checks original candidates before giving the solution set $answer', ({data, method, answer, check}) => {
    const question = renderToStaticMarkup(<RestrictedEquationSolve data={data} answer={false}/>);
    expect(question).not.toContain('Solution set:');
    expect(question).not.toContain('Candidate:');
    const solution = renderToStaticMarkup(<RestrictedEquationSolve data={data} answer/>);
    for (const text of [method, 'Original domain:', check, answer]) expect(solution).toContain(text);
});

it.each([rational, radical])('leaves the equation and witness to the learner in the construction question', data => {
    const question = renderToStaticMarkup(<ExtraneousSolutionExample data={data} answer={false}/>);
    expect(question).toContain('Write your original equation');
    expect(question).not.toContain('One possible equation');
    expect(question).not.toContain('the transformed polynomial equals 0');
    const solution = renderToStaticMarkup(<ExtraneousSolutionExample data={data} answer/>);
    expect(solution).toContain('One possible equation');
    expect(solution).toContain('the transformed polynomial equals 0');
    expect(solution).toContain(data.solve.kind === 'rational' ? 'vanishes' : 'erases the sign');
});

it.each([{}, {...radical, solve: {...squareCase, solutions: [-1, 3]}}, {...radical, solve: {...squareCase, domain: {kind: 'all-real'}}},
    {...radical, solve: {...squareCase, rootsWithMultiplicity: [3]}}, {...radical, solve: {...squareCase, checks: [{input: 3}]}},
    {...rational, solve: {...rationalCase, leftNumerator: [0], pole: 0}},
    {...rational, solve: {...rationalCase, transformed: [2, 1]}}, {...rational, solve: {...rationalCase, rootsWithMultiplicity: [1]}},
    {...radical, construction: {equation: cubeCase, extraneousInput: -8}}, {...radical, construction: {equation: squareCase, extraneousInput: 3}},
    {...rational, upstreamTrip: {...rational.upstreamTrip, hours: 0}}, {...radical, solve: {...squareCase, isolatedRight: [0, Number.MAX_SAFE_INTEGER]}}
])('rejects inconsistent candidate checks, restrictions or solution witnesses', invalid => {
    expect(isRestrictedDomainEquation(invalid)).toBe(false);
    expect(() => renderToStaticMarkup(<RestrictedEquationSolve data={invalid as RestrictedDomainEquationProblem} answer/>)).toThrow();
});
