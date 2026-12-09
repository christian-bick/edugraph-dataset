import type {CircleSquareCompletion, ConicAxis, ConicResidual, CoordinateCircleEquation, CoordinateConicRelationsProblem,
    CoordinateFocalEquation, CoordinateParabolaEquation} from '../coordinate-conic-problems.ts';
import type {IntegerPlanePoint} from '../equations-and-slope.ts';
import {sameStatementEvidence} from './algebra-statement.ts';
import {isRecord, isSafeInteger} from './values.ts';

const point = (v: unknown): v is IntegerPlanePoint => isRecord(v) && isSafeInteger(v.x) && isSafeInteger(v.y);
const orientation = (v: unknown): v is ConicAxis => v === 'horizontal' || v === 'vertical';
const safe = (n: bigint) => {
    const result = Number(n);
    if (!isSafeInteger(result)) throw new RangeError('The conic coefficient exceeds the exact integer range.');
    return result;
};
/** Expand a centered equation in X=x−h, Y=y−k. The authored axes are parallel to the coordinate axes. */
function centered(center: IntegerPlanePoint, xx: bigint, yy: bigint, x: bigint, y: bigint, k: bigint): ConicResidual {
    const h = BigInt(center.x), v = BigInt(center.y);
    return {xx:safe(xx),xy:0,yy:safe(yy),x:safe(x-2n*xx*h),y:safe(y-2n*yy*v),
        constant:safe(xx*h*h+yy*v*v-x*h-y*v+k)};
}
function along(p: IntegerPlanePoint, axis: ConicAxis, by: number): IntegerPlanePoint {
    return axis === 'horizontal' ? {x:safe(BigInt(p.x)+BigInt(by)),y:p.y} : {x:p.x,y:safe(BigInt(p.y)+BigInt(by))};
}

/** Reusable implicit circle input for both line–circle intersections and a graph of the entire locus. */
export function coordinateCircle(center: IntegerPlanePoint, radiusSquared: number): CoordinateCircleEquation {
    if (!point(center) || !isSafeInteger(radiusSquared) || radiusSquared <= 0) throw new RangeError('A circle needs an integer center and a positive squared radius.');
    const root = Math.trunc(Math.sqrt(radiusSquared));
    const radius = BigInt(root)**2n === BigInt(radiusSquared) ? {kind:'integer' as const,value:root} : {kind:'square-root' as const,radicand:radiusSquared};
    return {kind:'circle',center,radiusSquared,radius,residual:centered(center,1n,1n,0n,0n,-BigInt(radiusSquared))};
}
export function completeCircle(circle: CoordinateCircleEquation, leadingFactor: number): CircleSquareCompletion {
    if (!isSafeInteger(leadingFactor) || leadingFactor === 0) throw new RangeError('The leading factor must be a nonzero integer.');
    const scale = (n: number) => safe(BigInt(n) * BigInt(leadingFactor));
    const {center,residual:r} = circle;
    return {circle,leadingFactor,expanded:{xx:scale(r.xx),xy:0,yy:scale(r.yy),x:scale(r.x),y:scale(r.y),constant:scale(r.constant)},
        addX:safe(BigInt(center.x)**2n),addY:safe(BigInt(center.y)**2n),rightBeforeCompleting:safe(-BigInt(r.constant))};
}
export function coordinateParabola(vertex: IntegerPlanePoint, axis: ConicAxis, focalOffset: number): CoordinateParabolaEquation {
    if (!point(vertex) || !orientation(axis) || !isSafeInteger(focalOffset) || focalOffset === 0) throw new RangeError('The focus must lie off the directrix.');
    const fourP = safe(4n*BigInt(focalOffset)), horizontal = axis === 'horizontal';
    const coordinate = horizontal ? 'x' : 'y';
    return {kind:'parabola',vertex,axis,focalOffset,fourP,focus:along(vertex,axis,focalOffset),
        directrix:{coordinate,value:safe(BigInt(vertex[coordinate])-BigInt(focalOffset))},
        residual:horizontal ? centered(vertex,0n,1n,-BigInt(fourP),0n,0n) : centered(vertex,1n,0n,0n,-BigInt(fourP),0n)};
}
export function coordinateFocalConic(kind: 'ellipse' | 'hyperbola', center: IntegerPlanePoint, axis: ConicAxis,
    a: number, c: number): CoordinateFocalEquation {
    if (!point(center) || !orientation(axis) || !isSafeInteger(a) || !isSafeInteger(c) || a <= 0 || c <= 0
        || (kind === 'ellipse' ? a <= c : a >= c)) throw new RangeError('Check the focal separation and the positive defining distance constant.');
    const a2 = BigInt(a)**2n, c2 = BigInt(c)**2n, b2 = kind === 'ellipse' ? a2-c2 : c2-a2;
    const transverse = kind === 'ellipse' ? a2 : -a2;
    const [xx,yy] = axis === 'horizontal' ? [b2,transverse] as const : [transverse,b2] as const;
    return {kind,center,axis,a,c,aSquared:safe(a2),bSquared:safe(b2),distanceConstant:safe(2n*BigInt(a)),
        foci:[along(center,axis,-c),along(center,axis,c)],residual:centered(center,xx,yy,0n,0n,-a2*b2)};
}
function isCircle(v: unknown): v is CoordinateCircleEquation {
    return isRecord(v) && v.kind === 'circle' && point(v.center) && isSafeInteger(v.radiusSquared)
        && sameStatementEvidence(coordinateCircle(v.center,v.radiusSquared),v);
}
export function isCoordinateConicRelations(v: unknown): v is CoordinateConicRelationsProblem {
    if (!isRecord(v) || !isRecord(v.recovery) || !isRecord(v.derivation)) return false;
    try {
        const {recovery,derivation:d} = v;
        if (!isCircle(recovery.circle) || !isSafeInteger(recovery.leadingFactor)
            || !sameStatementEvidence(completeCircle(recovery.circle,recovery.leadingFactor),recovery)) return false;
        if (d.kind === 'circle') return isCircle(d);
        if (!orientation(d.axis)) return false;
        if (d.kind === 'parabola') return point(d.vertex) && isSafeInteger(d.focalOffset)
            && sameStatementEvidence(coordinateParabola(d.vertex,d.axis,d.focalOffset),d);
        return (d.kind === 'ellipse' || d.kind === 'hyperbola') && point(d.center) && isSafeInteger(d.a) && isSafeInteger(d.c)
            && sameStatementEvidence(coordinateFocalConic(d.kind,d.center,d.axis,d.a,d.c),d);
    } catch (error) {
        if (error instanceof RangeError) return false;
        throw error;
    }
}
