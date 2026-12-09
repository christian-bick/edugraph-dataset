import type {MixedIntersection, MixedSystemProblem} from '../../../types/plane-equation-locus-problems.ts';
import {isMixedSystem} from '../../../types/problem-guards/mixed-linear-quadratic-system.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {approximate, coordinateText, dependentExpression, planeEquation, PlaneLocusGraph, polynomialText} from './plane-locus-graphics.tsx';

type Props = {data:MixedSystemProblem; answer:boolean};
const pair = (p: MixedIntersection) => '('+coordinateText(p.x,p.radicand)+', '+coordinateText(p.y,p.radicand)+')';
function validate(id: string,data: MixedSystemProblem) {
    validateProblemData(id,data,['line','conic','reduction','intersectionKind']);
    if (!isMixedSystem(data)) throw new ViewValidationError(id,'The line, quadratic locus, reduction and complete real intersection must agree.');
}
const set = (data: MixedSystemProblem) => data.solutions.length ? '{ '+data.solutions.map(pair).join(', ')+' }' : '∅';
function Count({d}: {d:MixedSystemProblem}) {
    const discriminant = d.reduction.discriminant;
    if (discriminant === null) return <>The reduced equation is linear with nonzero coefficient, so there is exactly one crossing.</>;
    return <>Its discriminant is {discriminant}. {discriminant < 0 ? 'There are no real roots.' :
        discriminant === 0 ? 'The repeated real root gives one point of tangency.' : 'The two distinct real roots give two intersection points.'}</>;
}
export function MixedSystemAlgebraicSolve({data,answer}: Props) {
    validate('mixed-system-algebraic-solve',data);
    const {line,conic,reduction} = data, t = line.free;
    const dependent = '('+dependentExpression(line)+')';
    const substituted = line.free === 'x' ? planeEquation(conic,'x',dependent) : planeEquation(conic,dependent,'y');
    return <ExerciseCard title="Solve the mixed system algebraically">
        <p className="font-serif text-xl">{planeEquation(line)}<br/>{planeEquation(conic)}</p>
        <p>Find every real ordered pair (x, y) satisfying both equations. Show the substitution or elimination and check all candidates in the original equations.</p>
        {answer && <WorkedAnswer>
            <p>Substitute the line into the {conic.kind}, giving {substituted}. Collecting terms gives
                {' '}{polynomialText([[reduction.a,t+'²'],[reduction.b,t],[reduction.c,'']])} = 0.</p>
            <p><Count d={data}/> {data.solutions.length > 0 && <>
                {reduction.a ? 'Using the quadratic formula gives ' : 'Isolating the remaining unknown gives '}{t} =
                {' '}{data.solutions.map(p => coordinateText(p[t],p.radicand)).join(' or ')}. Recover the other coordinate from {planeEquation(line)}.</>}</p>
            {data.solutions.map(p => {
                const x = '('+coordinateText(p.x,p.radicand)+')', y = '('+coordinateText(p.y,p.radicand)+')';
                return <div key={pair(p)} className="rounded border border-emerald-200 bg-white p-2 text-base"><strong>Check {pair(p)}</strong>
                    <p>{planeEquation(line,x,y)}. Left minus right = {coordinateText(p.lineResidual,p.radicand)}.</p>
                    <p>{planeEquation(conic,x,y)}. Collected quadratic residual = {coordinateText(p.conicResidual,p.radicand)}.</p></div>;
            })}
            <p>The complete solution set is <strong>{set(data)}</strong>.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
export function MixedSystemGraphicalSolve({data,answer}: Props) {
    validate('mixed-system-graphical-solve',data);
    const {line,conic} = data;
    const markers = data.solutions.map((p,i) => ({x:approximate(p.x,p.radicand),y:approximate(p.y,p.radicand),label:String.fromCharCode(65+i)}));
    return <ExerciseCard title="Solve the mixed system by graphing">
        <p><strong className="text-blue-800">Line</strong>　{planeEquation(line)}<br/>
            <strong className="text-fuchsia-800">{conic.kind === 'circle' ? 'Circle' : 'Parabola'}</strong>　{planeEquation(conic)}</p>
        <p>Draw both loci on the same scaled axes. Mark every intersection and report the full set of ordered pairs, allowing an empty set.</p>
        <PlaneLocusGraph extent={data.extent} curves={answer ? [line,conic] : []} points={answer ? markers : []}/>
        {answer && <WorkedAnswer>
            <p>{data.intersectionKind === 'secant' ? 'The line crosses the curve at the two marked points.' :
                data.intersectionKind === 'tangent' ? 'The line touches the curve at its single marked point.' :
                    data.intersectionKind === 'disjoint' ? 'The two graphs do not meet.' : 'The line crosses the parabola at the single marked point.'}
                {' '}The common solution set is <strong>{set(data)}</strong>.</p>
            {data.solutions.some(p => p.radicand > 1) && <p>On the axes, {markers.map(p => p.label+' ≈ ('+p.x.toFixed(2)+', '+p.y.toFixed(2)+')').join(' and ')}.</p>}
            <p>To check completeness, substitute the line into the quadratic equation. <Count d={data}/></p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
