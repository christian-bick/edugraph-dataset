import type {AlgebraicScalar, ArithmeticOperation, CompositePolygonMeasuresProblem, PolygonAreaPoint} from '../problems.ts';
import {affineCoefficientArithmetic, compareAffineScalars, equalAffineScalars} from './algebra-affine.ts';
import {sameStatementEvidence} from './algebra-statement.ts';
import {exactPolygonArea, isExactTrianglePartition, isPolygonAreaSegmentLength, type PolygonAreaCellBoundary} from './polygon-area-geometry.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isDenseArray, isRecord, isTrimmedNonemptyString} from './values.ts';

const eq = equalAffineScalars;
const less = (first: AlgebraicScalar, second: AlgebraicScalar): boolean => compareAffineScalars(first, second) < 0;
const two = {numerator: 2, denominator: 1};

function isPoint(value: unknown): value is PolygonAreaPoint {
    return isRecord(value) && isTrimmedNonemptyString(value.id) && isCanonicalSignedRational(value.x) && isCanonicalSignedRational(value.y);
}

function sameIds(value: unknown, points: readonly PolygonAreaPoint[]): boolean {
    return isDenseArray(value) && value.length === points.length && points.every((point, index) => point.id === value[index]);
}

function dimension(value: unknown, first: PolygonAreaPoint, second: PolygonAreaPoint): value is CompositePolygonMeasuresProblem['dimensions']['pentagonBase'] {
    return isRecord(value) && isRecord(value.segment) && value.segment.fromId === first.id && value.segment.toId === second.id
        && isCanonicalSignedRational(value.value) && value.value.numerator > 0 && isPolygonAreaSegmentLength(first, second, value.value);
}

const arithmetic = (value: unknown, operation: ArithmeticOperation, first: AlgebraicScalar, second: AlgebraicScalar): boolean =>
    sameStatementEvidence(value, affineCoefficientArithmetic(operation, first, second));

const cell = (cellId: string, a: PolygonAreaPoint, b: PolygonAreaPoint, c: PolygonAreaPoint): PolygonAreaCellBoundary =>
    ({cellId, vertices: [a.id, b.id, c.id]});

/** Prove both pieces and their union using the existing exact triangle partition geometry. */
export function isCompositePolygonMeasuresProblem(value: unknown): value is CompositePolygonMeasuresProblem {
    try {
        if (!isRecord(value) || value.kind !== 'composite-polygon-measures' || !isDenseArray(value.points) || !value.points.every(isPoint)
            || !isRecord(value.pentagon) || !isRecord(value.extension) || !isRecord(value.context) || !isRecord(value.units)
            || !isRecord(value.dimensions) || !isRecord(value.contact)) return false;
        const {points, pentagon, extension, dimensions, context, units, contact} = value;
        if (context.dimensionThroughText !== 'extensionHeight' || (context.kind === 'garden-bed'
            ? units.length !== 'meters' || units.area !== 'square-meters'
            : context.kind !== 'fabric-panel' || units.length !== 'centimeters' || units.area !== 'square-centimeters')) return false;
        const registry = new Map(points.map(point => [point.id, point]));
        if (registry.size !== points.length || !isDenseArray(pentagon.boundary) || !isDenseArray(extension.boundary)
            || pentagon.boundary.length !== 5 || extension.boundary.length !== 4) return false;
        const [a, b, c, peak, e] = pentagon.boundary.map(id => typeof id === 'string' ? registry.get(id) : undefined);
        const [f, g, h, i] = extension.boundary.map(id => typeof id === 'string' ? registry.get(id) : undefined);
        if (!a || !b || !c || !peak || !e || !f || !g || !h || !i || !sameIds(value.boundary, [a, b, f, g, h, i, c, peak, e])
            || contact.fromId !== f.id || contact.toId !== i.id) return false;
        if (!eq(a.y, b.y) || !eq(b.x, c.x) || !eq(c.y, e.y) || !eq(e.x, a.x)
            || !less(a.x, b.x) || !less(b.y, c.y) || !less(e.x, peak.x) || !less(peak.x, c.x) || !less(c.y, peak.y)
            || !eq(f.x, c.x) || !eq(f.x, i.x) || !eq(g.x, h.x) || !eq(f.y, g.y) || !eq(h.y, i.y)
            || !less(f.x, g.x) || !less(b.y, f.y) || !less(f.y, i.y) || !less(i.y, c.y)) return false;
        const footId = isRecord(dimensions.roofRise) && isRecord(dimensions.roofRise.segment) ? dimensions.roofRise.segment.fromId : undefined;
        const foot = typeof footId === 'string' ? registry.get(footId) : undefined;
        if (!foot || !eq(foot.x, peak.x) || !eq(foot.y, c.y)
            || !dimension(dimensions.pentagonBase, a, b) || !dimension(dimensions.wallHeight, a, e)
            || !dimension(dimensions.roofRise, foot, peak) || !dimension(dimensions.extensionWidth, f, g)
            || !dimension(dimensions.extensionHeight, g, h)) return false;
        const mainCells = [cell('base-first', a, b, c), cell('base-second', a, c, e), cell('roof', e, c, peak)];
        const extensionCells = [cell('extension-first', f, g, h), cell('extension-second', f, h, i)];
        if (!isExactTrianglePartition(points, [a.id, b.id, c.id, peak.id, e.id], mainCells)
            || !isExactTrianglePartition(points, [f.id, g.id, h.id, i.id], extensionCells)
            || !isExactTrianglePartition(points, [a.id, b.id, f.id, g.id, h.id, i.id, c.id, peak.id, e.id], [...mainCells, ...extensionCells])) return false;

        const base = dimensions.pentagonBase.value;
        const rectangleArea = affineCoefficientArithmetic('multiplication', base, dimensions.wallHeight.value);
        const doubledRoofArea = affineCoefficientArithmetic('multiplication', base, dimensions.roofRise.value);
        const roofArea = affineCoefficientArithmetic('division', doubledRoofArea.result, two);
        const mainArea = exactPolygonArea([a, b, c, peak, e]);
        const extensionArea = exactPolygonArea([f, g, h, i]);
        return sameStatementEvidence(pentagon.rectangleArea, rectangleArea) && sameStatementEvidence(pentagon.doubledRoofArea, doubledRoofArea)
            && sameStatementEvidence(pentagon.roofArea, roofArea) && arithmetic(pentagon.area, 'addition', rectangleArea.result, roofArea.result)
            && arithmetic(extension.area, 'multiplication', dimensions.extensionWidth.value, dimensions.extensionHeight.value)
            && arithmetic(value.totalArea, 'addition', mainArea, extensionArea);
    } catch { return false; }
}
