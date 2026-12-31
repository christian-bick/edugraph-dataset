import type {SolidModelPartsProblem} from '../solid-model-parts.ts';
import {isPolyhedralNetProblem} from './polyhedral-net.ts';

const isDimension = (value: unknown): value is number =>
    typeof value === 'number' && Number.isSafeInteger(value) && value >= 1 && value <= 16;

export function isSolidModelPartsProblem(value: unknown): value is SolidModelPartsProblem {
    if (!value || typeof value !== 'object') return false;
    const data = value as Partial<SolidModelPartsProblem>;
    if (data.kind !== 'solid-model-parts' || !data.bounds) return false;
    const {columns, rows, layers} = data.bounds;
    if (![columns, rows, layers].every(isDimension)) return false;

    if (data.construction === 'filled') {
        return data.unitCubeEdgeLength === 1 && columns === rows && rows === layers && columns >= 3 && columns <= 4
            && Array.isArray(data.occupiedCells) && data.occupiedCells.length === columns * rows * layers
            && Array.from(data.occupiedCells).every((cell, index) => cell
                && cell.column === index % columns && cell.row === Math.floor(index / columns) % rows
                && cell.layer === Math.floor(index / (columns * rows)));
    }

    return data.construction === 'boundary'
        && isPolyhedralNetProblem(data.polyhedron) && data.polyhedron.solidKind === 'rectangular-prism'
        && data.polyhedron.surfaceAdditivity.length === 0
        && data.polyhedron.solid.vertices.every(({point: {x, y, z}}) =>
            x.denominator === 1 && (x.numerator === 0 || x.numerator === columns)
            && y.denominator === 1 && (y.numerator === 0 || y.numerator === rows)
            && z.denominator === 1 && (z.numerator === 0 || z.numerator === layers));
}
