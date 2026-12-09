import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {coordinateCircle, coordinateParabola} from '../../../types/problem-guards/coordinate-conic.ts';
import {isMixedSystem, mixedSystemEvidence} from '../../../types/problem-guards/mixed-linear-quadratic-system.ts';
import {isPlaneEquationLoci, locusTestPoint, parametricLine} from '../../../types/problem-guards/plane-equation-locus.ts';
import {EquationGraphSolutionSet} from './equation-locus-task.tsx';
import {MixedSystemAlgebraicSolve, MixedSystemGraphicalSolve} from './mixed-system-tasks.tsx';

const circle = coordinateCircle({x:0,y:0},3);
const standard = mixedSystemEvidence(parametricLine('x',-3,0),circle,9);
const parabola = coordinateParabola({x:0,y:0},'vertical',1);
it('derives both exact radical pairs in the standard example and checks both original equations', () => {
    const question = renderToStaticMarkup(<MixedSystemAlgebraicSolve data={standard} answer={false}/>);
    expect(question).not.toContain('√30');
    const answer = renderToStaticMarkup(<MixedSystemAlgebraicSolve data={standard} answer/>);
    for (const text of ['10x² − 3 = 0','(−√30/10, 3√30/10)','(√30/10, −3√30/10)','Left minus right = 0','quadratic residual = 0']) expect(answer).toContain(text);
});
it.each([
    {data:standard,expected:'two marked points',n:2},
    {data:mixedSystemEvidence(parametricLine('x',0,0),parabola,9),expected:'single marked point',n:1},
    {data:mixedSystemEvidence(parametricLine('x',0,-2),parabola,9),expected:'do not meet',n:0},
    {data:mixedSystemEvidence(parametricLine('y',0,2),parabola,9),expected:'one crossing',n:1}
])('shows blank axes in the drawing task and plots the complete solution with $n intersection points', ({data,expected,n}) => {
    const q = renderToStaticMarkup(<MixedSystemGraphicalSolve data={data} answer={false}/>);
    expect(q).toContain('scaled axes');
    expect(q).not.toContain('data-curve=');
    const a = renderToStaticMarkup(<MixedSystemGraphicalSolve data={data} answer/>);
    expect(a).toContain('data-curve="line"');
    expect(a).toContain('data-curve="'+data.conic.kind+'"');
    expect(a).toContain(expected);
    expect(data.solutions).toHaveLength(n);
});
it('tests both directions of membership on a clipped circle and checks an actual outside point', () => {
    const equation = coordinateCircle({x:4,y:0},9), at = (x:number,y:number) => locusTestPoint(equation,{x,y});
    const data = {extent:5,equation,candidates:[at(4,3),at(4,0),at(4,-3)],beyondWindow:at(7,0)};
    const q = renderToStaticMarkup(<EquationGraphSolutionSet data={data} answer={false}/>);
    expect(q).toContain('data-curve="circle"');
    expect(q).not.toContain('(7, 0)');
    const a = renderToStaticMarkup(<EquationGraphSolutionSet data={data} answer/>);
    for (const text of ['0 ≠ 9','9 = 9','every pair with equal sides','(7, 0)']) expect(a).toContain(text);
    expect(isPlaneEquationLoci({...data,beyondWindow:at(4,3)})).toBe(false);
    expect(isPlaneEquationLoci({...data,candidates:[at(4,3),at(4,3),at(4,0)]})).toBe(false);
    expect(isPlaneEquationLoci({...data,candidates:[at(4,3),at(4,0),at(3,0)]})).toBe(false);
    expect(isPlaneEquationLoci({...data,candidates:[at(4,3),at(4,0),{...at(4,-3),right:3}]})).toBe(false);
});
it('rejects a line masquerading as a degree-two equation and a dropped or spurious intersection', () => {
    expect(isMixedSystem({...standard,conic:{...circle,residual:{...circle.residual,xx:0,yy:0}}})).toBe(false);
    expect(isMixedSystem({...standard,solutions:standard.solutions.slice(1)})).toBe(false);
    expect(isMixedSystem({...standard,solutions:[...standard.solutions,standard.solutions[0]]})).toBe(false);
    expect(isMixedSystem({...standard,line:{...standard.line,equation:{a:0,b:0,c:0}}})).toBe(false);
});
