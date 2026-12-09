import type {IntegerPlanePoint, PlaneLine, PlanePoint} from '../equations-and-slope.ts';
import type {GraphedHalfPlane, PlaneInequality, PlanarInequalityProblem} from '../planar-inequality-problems.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

function isIntegerPoint(value: unknown): value is IntegerPlanePoint {
    return isRecord(value) && isSafeInteger(value.x) && isSafeInteger(value.y);
}
function isPoint(value: unknown): value is PlanePoint {
    return isRecord(value) && isCanonicalSignedRational(value.x) && isCanonicalSignedRational(value.y);
}
function isCorner(value: unknown): value is PlanarInequalityProblem['corners'][number] {
    return isRecord(value) && isPoint(value.point) && typeof value.included === 'boolean';
}
const lowerBound = (relation: string) => relation === '>' || relation === '≥';

function residual({a, b, c}: PlaneLine, {x, y}: PlanePoint): bigint {
    return BigInt(a) * BigInt(x.numerator) * BigInt(y.denominator) + BigInt(b) * BigInt(y.numerator) * BigInt(x.denominator)
        - BigInt(c) * BigInt(x.denominator) * BigInt(y.denominator);
}

export function halfPlaneContains(line: PlaneInequality, point: PlanePoint, closure: boolean): boolean {
    const difference = residual(line, point);
    if (difference === 0n) return closure || line.relation === '≤' || line.relation === '≥';
    return lowerBound(line.relation) ? difference > 0n : difference < 0n;
}

function isConstraint(value: unknown): value is GraphedHalfPlane {
    if (!isRecord(value) || !isSafeInteger(value.a) || !isSafeInteger(value.b) || !isSafeInteger(value.c)
        || (value.a === 0 && value.b === 0) || !['<', '≤', '>', '≥'].includes(String(value.relation))
        || !isDenseArray(value.endpoints) || value.endpoints.length !== 2 || !value.endpoints.every(isPoint)
        || !isIntegerPoint(value.testPoint) || !isSafeInteger(value.testValue)) return false;
    const {a, b, c, endpoints, testPoint, testValue} = value;
    return testValue === a * testPoint.x + b * testPoint.y
        && (lowerBound(String(value.relation)) ? testValue > c : testValue < c)
        && endpoints.every(p => residual({a, b, c}, p) === 0n);
}

export function isPlanarInequalityProblem(data: unknown): data is PlanarInequalityProblem {
    if (!isRecord(data) || data.kind !== 'planar-linear-inequalities' || !isSafeInteger(data.extent)
        || data.extent < 1 || data.extent > 15 || !isDenseArray(data.constraints)
        || data.constraints.length < 1 || data.constraints.length > 3 || !data.constraints.every(isConstraint)
        || !isDenseArray(data.polygon) || !data.polygon.every(isPoint) || !isDenseArray(data.corners)
        || !data.corners.every(isCorner)
        || !isRecord(data.region)) return false;
    const {region, extent, constraints} = data;
    const insideFrame = ({x, y}: PlanePoint) => Math.abs(x.numerator) <= extent * x.denominator
        && Math.abs(y.numerator) <= extent * y.denominator;
    if (!data.polygon.every(p => insideFrame(p) && constraints.every(line => halfPlaneContains(line, p, true)))
        || !constraints.every(line => line.endpoints.every(insideFrame))) return false;
    if (!data.corners.every(({point, included}) => constraints.filter(line => residual(line, point) === 0n).length >= 2
        && constraints.every(line => halfPlaneContains(line, point, true))
        && included === constraints.every(line => halfPlaneContains(line, point, false)))) return false;
    if (region.kind === 'empty') {
        const [lower, upper] = constraints;
        return constraints.length === 2 && lower!.a === upper!.a && lower!.b === upper!.b
            && lowerBound(lower!.relation) && !lowerBound(upper!.relation) && lower!.c > upper!.c
            && data.polygon.length === 0 && data.corners.length === 0;
    }
    const witness = region.witness;
    if (!isIntegerPoint(witness) || !data.constraints.every(({a, b, c, relation}) => {
        const value = a * witness.x + b * witness.y;
        return lowerBound(relation) ? value > c : value < c;
    })) return false;
    if (region.kind === 'bounded') return data.corners.length >= 3;
    const direction = region.direction;
    return region.kind === 'unbounded' && isIntegerPoint(direction) && (direction.x !== 0 || direction.y !== 0)
        && data.constraints.every(({a, b, relation}) => {
            const change = a * direction.x + b * direction.y;
            return lowerBound(relation) ? change >= 0 : change <= 0;
        });
}
