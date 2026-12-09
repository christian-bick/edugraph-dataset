import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {ExponentialLogarithmProblem} from '../../../types/problems.ts';
import {inverseSolve, isExponentialLogarithm, logarithmicModel} from '../../../types/problem-guards/exponential-logarithm.ts';
import {CalculatorWorksheet} from './calculator-worksheet.tsx';
import {ExplainExponentialLogInverse, ExponentialModelExactSolution, LogarithmicCalculatorEvaluation, SolveExponentialLogInverse} from './exponential-logarithm-tasks.tsx';

const q = (numerator: number, denominator = 1) => ({numerator,denominator});
const data: ExponentialLogarithmProblem = {...inverseSolve(q(1,4),q(-3,2),'exponent',2,1),
    model: logarithmicModel('signal-power',2,18,q(-1,2),12,2)};
it('explains both inverse identities and their complete real domains for a decreasing base', () => {
    const question = renderToStaticMarkup(<ExplainExponentialLogInverse data={data} answer={false}/>);
    expect(question).not.toContain('takes every positive value exactly once');
    const solution = renderToStaticMarkup(<ExplainExponentialLogInverse data={data} answer/>);
    for (const text of ['strictly decreasing','every real u','every v &gt; 0','unique exponent']) expect(solution).toContain(text);
});
it.each(['exponent','argument'] as const)('solves for the unknown in the %s and checks the original equation', unknown => {
    const d = {...data,...inverseSolve(q(1,4),q(-3,2),unknown,2,1)};
    const question = renderToStaticMarkup(<SolveExponentialLogInverse data={d} answer={false}/>);
    expect(question).not.toContain('Substitution gives');
    const solution = renderToStaticMarkup(<SolveExponentialLogInverse data={d} answer/>);
    expect(solution).toContain(unknown === 'exponent' ? 'logarithmic form' : 'exponential form');
    expect(solution).toContain(unknown === 'exponent' ? '−5/4' : '7/2');
    expect(solution).toContain('argument is 8 &gt; 0');
});
it.each([2,10,'e'] as const)('keeps the exact solution and calculator response separate for base %s', base => {
    const d = {...data,model: logarithmicModel('signal-power',base,18,q(-1,2),12,2)};
    const calculator = d.model.calculator;
    const question = renderToStaticMarkup(<ExponentialModelExactSolution data={d} answer={false}/>);
    expect(question).not.toContain('Divide by 18');
    const exact = renderToStaticMarkup(<ExponentialModelExactSolution data={d} answer/>);
    expect(exact).toContain('Divide by 18');
    expect(exact).toContain('2/3');
    expect(exact).not.toContain('Scientific calculator');
    expect(exact).not.toContain(calculator.display);
    const entryQuestion = renderToStaticMarkup(<LogarithmicCalculatorEvaluation data={d} answer={false}/>);
    expect(entryQuestion).toContain('The exact time is');
    expect(entryQuestion).not.toContain(calculator.entry);
    expect(entryQuestion).not.toContain(calculator.display);
    const result = renderToStaticMarkup(<LogarithmicCalculatorEvaluation data={d} answer/>);
    for (const s of [calculator.entry,calculator.display,calculator.rounded+' minutes']) expect(result).toContain(s);
    expect(result).not.toContain('Angle mode');
});

it('makes angle mode observable when the future calculator consumer supplies an angle-sensitive expression', () => {
    const evidence = {entry: 'asin(0.5)', display: '30', rounded: '30.0', decimalPlaces: 1, angleMode: 'degrees'} as const;
    const html = renderToStaticMarkup(<CalculatorWorksheet given={<p>Find the principal angle whose sine is 0.5.</p>}
        evidence={evidence} quantity="angle" unit="degrees" answer/>);
    expect(html).toContain('Angle mode degrees');
    expect(html).toContain('30.0 degrees');
});
it.each([{}, {...data,base:q(1)}, {...data,base:q(-2)}, {...data,base:q(3)},
    {...data,exponent:q(1,3)}, {...data,exponent:q(54)}, {...data,argument:q(-8)},
    {...data,solve:{...data.solve,solution:q(7)}}, {...data,model:{...data.model,initial:0}},
    {...data,model:{...data.model,target:40}}, {...data,model:{...data.model,ratio:q(3,2)}},
    {...data,model:{...data.model,calculator:{...data.model.calculator,entry:'log(12/18)'}}},
    {...data,model:{...data.model,calculator:{...data.model.calculator,rounded:'1.00'}}}
])('rejects broken bases, exponent identities, model domains and calculator evidence', invalid => {
    expect(isExponentialLogarithm(invalid)).toBe(false);
    expect(() => renderToStaticMarkup(<ExponentialModelExactSolution data={invalid as ExponentialLogarithmProblem} answer/>)).toThrow();
});
