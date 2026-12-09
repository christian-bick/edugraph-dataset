import type {CoordinateCircleEquation, CoordinateParabolaEquation} from '../../../types/coordinate-conic-problems.ts';
import type {ParametricPlaneLine, QuadraticRealCoordinate} from '../../../types/plane-equation-locus-problems.ts';
import {exactNumericValue} from './numerical-power-expression-format.tsx';
import {SquareCoordinateGrid} from './square-coordinate-grid.tsx';

type Curve = ParametricPlaneLine | CoordinateCircleEquation | CoordinateParabolaEquation;
const signed = (n: number) => String(n).replace('-','−');
export function polynomialText(terms: ReadonlyArray<readonly [number,string]>) {
    return terms.filter(([n]) => n !== 0).map(([n,s],i) => (n < 0 ? (i ? ' − ' : '−') : (i ? ' + ' : ''))
        + (s && Math.abs(n) === 1 ? '' : Math.abs(n)) + s).join('') || '0';
}
const delta = (s: string,n: number) => n === 0 ? s : '(' + s + (n < 0 ? ' + ' : ' − ') + Math.abs(n) + ')';
export function dependentExpression(line: ParametricPlaneLine, free: string = line.free) {
    return polynomialText([[line.slope,free],[line.intercept,'']]);
}
export function planeEquation(e: Curve, x = 'x', y = 'y') {
    if (e.kind === 'line') return (e.free === 'x' ? y : x) + ' = ' + dependentExpression(e,e.free === 'x' ? x : y);
    if (e.kind === 'circle') return delta(x,e.center.x) + '² + ' + delta(y,e.center.y) + '² = ' + e.radiusSquared;
    const horizontal = e.axis === 'horizontal';
    const u = horizontal ? delta(x,e.vertex.x) : delta(y,e.vertex.y);
    const v = horizontal ? delta(y,e.vertex.y) : delta(x,e.vertex.x);
    return v + '² = ' + signed(e.fourP) + '·' + u;
}
export function coordinateText(a: QuadraticRealCoordinate, d: number) {
    if (!a.radical.numerator) return exactNumericValue(a.rational).replace('-','−');
    const {numerator:n,denominator:k} = a.radical;
    const magnitude = (Math.abs(n) === 1 ? '' : String(Math.abs(n))) + '√' + d + (k === 1 ? '' : '/' + k);
    if (!a.rational.numerator) return (n < 0 ? '−' : '') + magnitude;
    return exactNumericValue(a.rational).replace('-','−') + (n < 0 ? ' − ' : ' + ') + magnitude;
}
export const approximate = (a: QuadraticRealCoordinate,d: number) =>
    a.rational.numerator/a.rational.denominator + a.radical.numerator/a.radical.denominator * Math.sqrt(d);

type Projection = {x:(n:number)=>number; y:(n:number)=>number};
function CurvePath({e,extent,pos,color}: {e:Curve;extent:number;pos:Projection;color:string}) {
    if (e.kind === 'circle') return <circle cx={pos.x(e.center.x)} cy={pos.y(e.center.y)} r={pos.x(Math.sqrt(e.radiusSquared))-pos.x(0)}
        fill="none" stroke={color} strokeWidth="3" data-curve="circle"/>;
    if (e.kind === 'line') {
        const start = -extent, end = extent, y0 = e.slope*start+e.intercept, y1 = e.slope*end+e.intercept;
        const horizontal = e.free === 'x';
        return <line x1={pos.x(horizontal ? start : y0)} y1={pos.y(horizontal ? y0 : start)}
            x2={pos.x(horizontal ? end : y1)} y2={pos.y(horizontal ? y1 : end)} stroke={color} strokeWidth="3" data-curve="line"/>;
    }
    // This quadratic Bézier has exactly the endpoint values and initial derivative of the parabola.
    const vertical = e.axis === 'vertical', transverse = vertical ? e.vertex.x : e.vertex.y, axial = vertical ? e.vertex.y : e.vertex.x;
    const lo = -extent, hi = extent, height = (t: number) => axial+(t-transverse)**2/e.fourP;
    const control = height(lo)+(hi-lo)*(lo-transverse)/e.fourP;
    const p = (t: number,h: number) => pos.x(vertical ? t : h)+' '+pos.y(vertical ? h : t);
    return <path d={'M '+p(lo,height(lo))+' Q '+p((lo+hi)/2,control)+' '+p(hi,height(hi))} fill="none" stroke={color} strokeWidth="3" data-curve="parabola"/>;
}
export function PlaneLocusGraph({extent,curves,points}: {extent:number;curves:readonly Curve[];
    points:readonly {x:number;y:number;label:string}[]}) {
    return <div className="w-full max-w-[410px]"><SquareCoordinateGrid extent={extent}>{pos => <>
        <defs><clipPath id="plane-locus-window"><rect x={pos.x(-extent)} y={pos.y(extent)} width={pos.x(extent)-pos.x(-extent)}
            height={pos.y(-extent)-pos.y(extent)}/></clipPath></defs>
        <g clipPath="url(#plane-locus-window)">{curves.map((e,i) => <CurvePath key={i} e={e} extent={extent} pos={pos} color={i === 0 ? '#1d4ed8' : '#a21caf'}/>)}</g>
        {points.map(({x,y,label}) => <g key={label}><circle cx={pos.x(x)} cy={pos.y(y)} r="4.5" stroke="white" fill="#0f172a" strokeWidth="1.5"/>
            <text x={pos.x(x)+6} y={pos.y(y)-7} fontSize="16" stroke="white" strokeWidth="3" paintOrder="stroke" fontWeight="bold">{label}</text></g>)}
    </>}</SquareCoordinateGrid></div>;
}
