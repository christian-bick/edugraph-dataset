import {isRecord as record, isSafeInteger as integer} from './values.ts';
import type {AlgebraicScalar, UnitCubeCell, FractionalRectangularPrismVolumeProblem} from '../problems.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {affineScalar} from './algebra-affine.ts';

export const fail = (message: string): never => {throw new RangeError(message);};
const positiveInteger = (value: unknown): value is number => integer(value) && value > 0;
const positive = (value: unknown): value is AlgebraicScalar => isCanonicalSignedRational(value) && value.numerator > 0;
export const scalar = (n: bigint, d = 1n): AlgebraicScalar => affineScalar(n, d);
const sameScalar = (value: unknown, expected: AlgebraicScalar): boolean => positive(value)
    && value.numerator === expected.numerator && value.denominator === expected.denominator;
const safeCount = (value: bigint): number => value <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(value) : fail('A stored count or denominator exceeds safe integer storage.');

/** Expected lengths precede density checks; a huge sparse array fails at its first hole. */
function array(value: unknown, length: number): value is unknown[] {
    if (!Array.isArray(value) || value.length !== length) return false;
    for (let index = 0; index < length; index++) if (!Object.hasOwn(value, index)) return false;
    return true;
}

/** No cell allocation: exact counts and reduced physical values are separate quantities. */
export function measures(bounds: unknown, denominator: unknown) {
    if (!record(bounds) || !positiveInteger(bounds.columns) || !positiveInteger(bounds.rows)
        || !positiveInteger(bounds.layers) || !positiveInteger(denominator) || denominator < 2) {
        return fail('Expected positive integer packing bounds and a partition denominator at least two.');
    }
    const columns = bounds.columns, rows = bounds.rows, layers = bounds.layers;
    const C = BigInt(columns), R = BigInt(rows), H = BigInt(layers), n = BigInt(denominator);
    const cubesPerLayer = safeCount(C * R), cubeCount = safeCount(C * R * H);
    safeCount(n * n * n);
    return {columns, rows, layers, denominator, C, R, H, cubesPerLayer, cubeCount,
        c: scalar(1n, n), face: scalar(1n, n * n), cube: scalar(1n, n * n * n),
        length: scalar(C, n), width: scalar(R, n), height: scalar(H, n),
        base: scalar(C * R, n * n), volume: scalar(C * R * H, n * n * n),
        layerVolume: scalar(C * R, n * n * n), widthHeight: scalar(R * H, n * n)};
}
type Measures = ReturnType<typeof measures>;

export function cellAt(index: number, m: Measures): UnitCubeCell {
    const position = BigInt(index);
    return {column: Number(position % m.C), row: Number(position / m.C % m.R), layer: Number(position / (m.C * m.R))};
}
const sameCell = (value: unknown, expected: UnitCubeCell): boolean => record(value)
    && integer(value.column) && integer(value.row) && integer(value.layer)
    && value.column === expected.column && value.row === expected.row && value.layer === expected.layer;
export function nonintegralInput(m: Measures, baseInput: boolean): boolean {
    return baseInput ? m.base.denominator !== 1 || m.height.denominator !== 1
        : m.length.denominator !== 1 || m.width.denominator !== 1 || m.height.denominator !== 1;
}

/** A supplied multiplication may commute its operands without changing its proof. */
function work(value: unknown, first: AlgebraicScalar, second: AlgebraicScalar, result: AlgebraicScalar): boolean {
    return record(value) && value.kind === 'binary' && value.operation === 'multiplication' && array(value.operands, 2)
        && sameScalar(value.result, result) && (sameScalar(value.operands[0], first) && sameScalar(value.operands[1], second)
            || sameScalar(value.operands[0], second) && sameScalar(value.operands[1], first));
}
function validGroups(value: unknown, m: Measures, axis: 'column' | 'layer'): boolean {
    const count = axis === 'layer' ? m.layers : m.columns, size = m.cubeCount / count;
    if (!array(value, count)) return false;
    for (let groupIndex = 0; groupIndex < count; groupIndex++) {
        const group = value[groupIndex];
        if (!record(group) || !integer(group.index) || group.index !== groupIndex || group.cubeCount !== size || !array(group.cells, size)) return false;
        for (let position = 0; position < size; position++) {
            const expected = axis === 'layer' ? cellAt(groupIndex * size + position, m)
                : {column: groupIndex, row: position % m.rows, layer: Math.floor(position / m.rows)};
            if (!sameCell(group.cells[position], expected)) return false;
        }
    }
    return true;
}

/** Full semantic acceptance, independent of builder profile, serialization or sampler caps. */
export function isFractionalRectangularPrismVolumeProblem(value: unknown): value is FractionalRectangularPrismVolumeProblem {
    try {
        if (!record(value) || value.kind !== 'fractional-rectangular-prism-volume' || value.unitId !== 'generic') return false;
        const m = measures(value.packingBounds, value.partitionDenominator), count = (n: number) => scalar(BigInt(n));
        if (value.cubesPerLayer !== m.cubesPerLayer || value.cubeCount !== m.cubeCount || !array(value.occupiedCells, m.cubeCount)) return false;
        for (let index = 0; index < m.cubeCount; index++) if (!sameCell(value.occupiedCells[index], cellAt(index, m))) return false;
        if (!validGroups(value.heightLayers, m, 'layer') || !sameScalar(value.unitCubeEdgeLength, m.c)
            || !sameScalar(value.unitCubeFaceAreaSquareUnits, m.face) || !sameScalar(value.unitCubeVolumeCubicUnits, m.cube)
            || !record(value.unitCubeProducts) || !work(value.unitCubeProducts.faceArea, m.c, m.c, m.face)
            || !work(value.unitCubeProducts.volume, m.face, m.c, m.cube) || !record(value.countProducts)
            || !work(value.countProducts.layerCount, count(m.columns), count(m.rows), count(m.cubesPerLayer))
            || !work(value.countProducts.totalCount, count(m.cubesPerLayer), count(m.layers), count(m.cubeCount))
            || !record(value.dimensions) || !sameScalar(value.dimensions.length, m.length) || !sameScalar(value.dimensions.width, m.width)
            || !sameScalar(value.dimensions.height, m.height) || !sameScalar(value.baseAreaSquareUnits, m.base)
            || !sameScalar(value.volumeCubicUnits, m.volume) || !record(value.physicalProducts)
            || !work(value.physicalProducts.baseArea, m.length, m.width, m.base)
            || !work(value.physicalProducts.volume, m.base, m.height, m.volume)
            || !work(value.packingVolumeProduct, count(m.cubeCount), m.cube, m.volume) || !record(value.measuredInput)) return false;
        const input = value.measuredInput, baseInput = input.kind === 'base-area-height';
        if (!nonintegralInput(m, baseInput) || !sameScalar(input.heightUnits, m.height)
            || (baseInput ? !sameScalar(input.baseAreaSquareUnits, m.base)
                : input.kind !== 'three-edges' || !sameScalar(input.lengthUnits, m.length) || !sameScalar(input.widthUnits, m.width))) return false;
        if (Object.hasOwn(value, 'countingTrace')) {
            if (!array(value.countingTrace, m.cubeCount)) return false;
            for (let index = 0; index < m.cubeCount; index++) {
                const row = value.countingTrace[index];
                if (!record(row) || row.ordinal !== index + 1 || !sameCell(row.cell, cellAt(index, m))) return false;
            }
        }
        const packing = Object.hasOwn(value, 'countedPackingEquivalence'), triple = Object.hasOwn(value, 'modeledTripleProduct');
        if (packing && triple || (packing || triple) && baseInput) return false;
        if (packing) {
            const proof = value.countedPackingEquivalence;
            if (!record(proof) || !Object.hasOwn(value, 'countingTrace') || !array(proof.edgeScaleProducts, 3)
                || !work(proof.edgeScaleProducts[0], count(m.columns), m.c, m.length)
                || !work(proof.edgeScaleProducts[1], count(m.rows), m.c, m.width)
                || !work(proof.edgeScaleProducts[2], count(m.layers), m.c, m.height)
                || !sameScalar(proof.layerVolumeCubicUnits, m.layerVolume)
                || !work(proof.countedLayerVolumeProduct, count(m.cubesPerLayer), m.cube, m.layerVolume)
                || !work(proof.measuredLayerVolumeProduct, m.base, m.c, m.layerVolume)
                || !work(proof.completeLayerVolumeProduct, count(m.layers), m.layerVolume, m.volume)) return false;
        }
        if (triple) {
            const proof = value.modeledTripleProduct;
            if (!record(proof) || !array(proof.factors, 3) || !sameScalar(proof.factors[0], m.length)
                || !sameScalar(proof.factors[1], m.width) || !sameScalar(proof.factors[2], m.height)
                || proof.cubesPerLayer !== m.cubesPerLayer || proof.layerCount !== m.layers || !sameScalar(proof.product, m.volume)) return false;
        }
        if (Object.hasOwn(value, 'associativeRegrouping')) {
            const proof = value.associativeRegrouping;
            if (!triple || !record(proof) || !sameScalar(proof.widthHeightProduct, m.widthHeight)
                || !work(proof.widthHeightArithmetic, m.width, m.height, m.widthHeight)
                || !work(proof.alternativeVolumeProduct, m.length, m.widthHeight, m.volume)
                || !validGroups(proof.columnSlices, m, 'column')) return false;
        }
        return true;
    } catch {return false;}
}
