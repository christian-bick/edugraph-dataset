import type {SpatialTriple} from '../../../types/spatial-vector-configurations.ts';

export const spatialCoordinates = (vector: SpatialTriple) => `(${vector.join(', ')})`;
export const squareSum = (vector: SpatialTriple) => vector.map(value => `(${value})²`).join(' + ');
export const spatialProduct = (a: SpatialTriple, b: SpatialTriple) => a.map((value, index) => `(${value})(${b[index]})`).join(' + ');
export const spatialDistance = (squared: number) => Number.isInteger(Math.sqrt(squared)) ? String(Math.sqrt(squared)) : `√${squared}`;

export function PointTriple({name, point}: {name: string; point: SpatialTriple}) {
    return <span className="font-mono"><strong>{name}</strong> {spatialCoordinates(point)}</span>;
}
