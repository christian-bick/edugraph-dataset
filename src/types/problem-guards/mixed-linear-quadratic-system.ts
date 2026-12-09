import type {AlgebraicScalar} from '../problems.ts';
import type {MixedIntersection, MixedSystemProblem, ParametricPlaneLine, QuadraticRealCoordinate} from '../plane-equation-locus-problems.ts';
import {addAffineScalars, affineScalar, multiplyAffineScalars} from './algebra-affine.ts';
import {sameStatementEvidence} from './algebra-statement.ts';
import {isGraphableCircle, isGraphableParabola, isParametricLine} from './plane-equation-locus.ts';
import {quadraticSpecialization} from './quadratic-equation.ts';
import {isRecord, isSafeInteger} from './values.ts';

const q = (n: number) => affineScalar(BigInt(n),1n);
const real = (rational: AlgebraicScalar, radical = q(0)): QuadraticRealCoordinate => ({rational,radical});
const plus = (a: QuadraticRealCoordinate, b: QuadraticRealCoordinate) => real(addAffineScalars(a.rational,b.rational),addAffineScalars(a.radical,b.radical));
const times = (a: QuadraticRealCoordinate, b: QuadraticRealCoordinate, d: number) => real(
    addAffineScalars(multiplyAffineScalars(a.rational,b.rational),multiplyAffineScalars(q(d),multiplyAffineScalars(a.radical,b.radical))),
    addAffineScalars(multiplyAffineScalars(a.rational,b.radical),multiplyAffineScalars(a.radical,b.rational)));
const scaled = (a: QuadraticRealCoordinate, n: number) => real(multiplyAffineScalars(q(n),a.rational),multiplyAffineScalars(q(n),a.radical));
const zero = (a: QuadraticRealCoordinate) => a.rational.numerator === 0 && a.radical.numerator === 0;

function intersection(t: QuadraticRealCoordinate, d: number, line: ParametricPlaneLine, conic: MixedSystemProblem['conic']): MixedIntersection {
    const dependent = plus(scaled(t,line.slope),real(q(line.intercept)));
    const x = line.free === 'x' ? t : dependent, y = line.free === 'y' ? t : dependent;
    const l = line.equation, e = conic.residual;
    const lineResidual = plus(plus(scaled(x,l.a),scaled(y,l.b)),real(q(-l.c)));
    const conicResidual = [scaled(times(x,x,d),e.xx),scaled(times(x,y,d),e.xy),scaled(times(y,y,d),e.yy),
        scaled(x,e.x),scaled(y,e.y)].reduce(plus,real(q(e.constant)));
    if (!zero(lineResidual) || !zero(conicResidual)) throw new RangeError('A mixed-system candidate failed substitution in the original equations.');
    return {radicand:d,x,y,lineResidual,conicResidual};
}

export function mixedSystemEvidence(line: ParametricPlaneLine, conic: MixedSystemProblem['conic'], extent: number): MixedSystemProblem {
    if (!isParametricLine(line) || (!isGraphableCircle(conic) && !isGraphableParabola(conic))
        || !isSafeInteger(extent) || extent < 3 || extent > 15) throw new RangeError('Expected a genuine affine line, quadratic conic and a scaled window.');
    const e = conic.residual, m = line.slope, k = line.intercept;
    // Substitute s·t+u for x and v·t+w for y. The free coordinate always ranges over all reals.
    const [s,u,v,w] = line.free === 'x' ? [1,0,m,k] as const : [m,k,1,0] as const;
    const a = e.xx*s*s + e.xy*s*v + e.yy*v*v || 0;
    const b = 2*e.xx*s*u + e.xy*(s*w+u*v) + 2*e.yy*v*w + e.x*s + e.y*v || 0;
    const c = e.xx*u*u + e.xy*u*w + e.yy*w*w + e.x*u + e.y*w + e.constant || 0;
    if (!a) {
        if (!b) throw new RangeError('Expected a nonconstant equation after substitution.');
        return {line,conic,extent,reduction:{a,b,c,discriminant:null},intersectionKind:'single-crossing',
            solutions:[intersection(real(affineScalar(-BigInt(c),BigInt(b))),1,line,conic)]};
    }
    const {discriminant,roots} = quadraticSpecialization(a,b,c);
    let solutions: MixedIntersection[] = [];
    if (roots.kind === 'double-real') solutions = [intersection(real(roots.value),1,line,conic)];
    if (roots.kind === 'real-pair') {
        solutions = roots.rationalValues ? roots.rationalValues.map(r => intersection(real(r),1,line,conic))
            : [-1,1].map(sign => intersection(real(roots.center,multiplyAffineScalars(q(sign),roots.offset.coefficient)),roots.offset.radicand,line,conic));
    }
    return {line,conic,extent,reduction:{a,b,c,discriminant},intersectionKind:discriminant < 0 ? 'disjoint' : discriminant === 0 ? 'tangent' : 'secant',solutions};
}
export function isMixedSystem(v: unknown): v is MixedSystemProblem {
    if (!isRecord(v) || !isParametricLine(v.line) || (!isGraphableCircle(v.conic) && !isGraphableParabola(v.conic)) || !isSafeInteger(v.extent)) return false;
    try { return sameStatementEvidence(mixedSystemEvidence(v.line,v.conic,v.extent),v); }
    catch (error) {
        if (error instanceof RangeError) return false;
        throw error;
    }
}
