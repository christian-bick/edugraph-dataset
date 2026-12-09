import type {CoordinateCircleEquation, CoordinateParabolaEquation} from '../coordinate-conic-problems.ts';
import type {IntegerPlanePoint} from '../equations-and-slope.ts';
import type {EquationLocusTestPoint, ParametricPlaneLine, PlaneEquationLociProblem} from '../plane-equation-locus-problems.ts';
import {sameStatementEvidence} from './algebra-statement.ts';
import {coordinateCircle, coordinateParabola} from './coordinate-conic.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const bounded = (n: unknown, limit: number): n is number => isSafeInteger(n) && Math.abs(n) <= limit;
const point = (p: unknown): p is IntegerPlanePoint => isRecord(p) && bounded(p.x,32) && bounded(p.y,32);
export function parametricLine(free: 'x' | 'y', slope: number, intercept: number): ParametricPlaneLine {
    if ((free !== 'x' && free !== 'y') || !bounded(slope,6) || !bounded(intercept,32)) throw new RangeError('Expected a bounded integer line.');
    const negated = slope === 0 ? 0 : -slope;
    return {kind:'line',free,slope,intercept,equation:free === 'x' ? {a:negated,b:1,c:intercept} : {a:1,b:negated,c:intercept}};
}
export function isParametricLine(v: unknown): v is ParametricPlaneLine {
    return isRecord(v) && (v.free === 'x' || v.free === 'y') && bounded(v.slope,6) && bounded(v.intercept,32)
        && sameStatementEvidence(parametricLine(v.free,v.slope,v.intercept),v);
}
export function isGraphableCircle(v: unknown): v is CoordinateCircleEquation {
    return isRecord(v) && v.kind === 'circle' && point(v.center) && bounded(v.radiusSquared,128) && v.radiusSquared > 0
        && sameStatementEvidence(coordinateCircle(v.center,v.radiusSquared),v);
}
export function isGraphableParabola(v: unknown): v is CoordinateParabolaEquation {
    return isRecord(v) && v.kind === 'parabola' && point(v.vertex) && (v.axis === 'horizontal' || v.axis === 'vertical')
        && bounded(v.focalOffset,6) && v.focalOffset !== 0 && sameStatementEvidence(coordinateParabola(v.vertex,v.axis,v.focalOffset),v);
}
export function linePoint(line: ParametricPlaneLine, t: number): IntegerPlanePoint {
    const dependent = line.slope*t + line.intercept;
    return line.free === 'x' ? {x:t,y:dependent} : {x:dependent,y:t};
}
export function locusTestPoint(e: PlaneEquationLociProblem['equation'], p: IntegerPlanePoint): EquationLocusTestPoint {
    if (e.kind === 'circle') return {point:p,left:(p.x-e.center.x)**2+(p.y-e.center.y)**2,right:e.radiusSquared};
    return {point:p,left:e.free === 'x' ? p.y : p.x,right:e.slope*(e.free === 'x' ? p.x : p.y)+e.intercept};
}
export function isPlaneEquationLoci(v: unknown): v is PlaneEquationLociProblem {
    if (!isRecord(v) || (!isGraphableCircle(v.equation) && !isParametricLine(v.equation)) || !bounded(v.extent,15) || v.extent < 3
        || !isDenseArray(v.candidates) || v.candidates.length !== 3 || !isRecord(v.beyondWindow)) return false;
    const {equation,extent,candidates,beyondWindow} = v;
    if (!point(beyondWindow.point)) return false;
    const coords = new Set<string>();
    let members = 0;
    for (const c of candidates) {
        if (!isRecord(c) || !point(c.point) || Math.max(Math.abs(c.point.x),Math.abs(c.point.y)) > extent
            || !sameStatementEvidence(locusTestPoint(equation,c.point),c)) return false;
        coords.add(c.point.x+','+c.point.y);
        if (c.left === c.right) members++;
    }
    return coords.size === 3 && members === 2 && Math.max(Math.abs(beyondWindow.point.x),Math.abs(beyondWindow.point.y)) > extent
        && beyondWindow.left === beyondWindow.right && sameStatementEvidence(locusTestPoint(equation,beyondWindow.point),beyondWindow);
}
