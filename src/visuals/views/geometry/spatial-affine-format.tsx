import type {SpatialObject, SpatialWitness} from '../../../types/spatial-affine-objects.ts';
import {spatialDot} from '../../../types/spatial-affine-objects.ts';
import type {SpatialTriple} from '../../../types/spatial-vector-configurations.ts';
import {spatialCoordinates} from './spatial-vector-format.tsx';

export const normalExpression = (normal: SpatialTriple): string => normal.map((coefficient, index) => {
    if (coefficient === 0) return '';
    const sign = coefficient < 0 ? '−' : '+';
    const magnitude = Math.abs(coefficient) === 1 ? '' : String(Math.abs(coefficient));
    return `${sign} ${magnitude}${['x', 'y', 'z'][index]}`;
}).filter(Boolean).join(' ').replace(/^\+ /, '');

export function ObjectEquation({name, object, parameter, dimension = 3}: {
    name: string; object: SpatialObject; parameter: string; dimension?: 2 | 3;
}) {
    const coordinates = (point: SpatialTriple) => `(${point.slice(0, dimension).join(', ')})`;
    return <p className="font-mono"><strong>{name}</strong> {object.kind === 'line'
        ? <>X = {coordinates(object.base)} + {parameter}{coordinates(object.direction)}, {parameter} ∈ ℝ</>
        : <>{normalExpression(object.normal)} = {object.constant}</>}</p>;
}

export function Incidence({name, witness, object, parameter}: {name: string; witness: SpatialWitness; object: SpatialObject; parameter: string}) {
    return <p>{name} = {spatialCoordinates(witness.point)} lies on the {object.kind === 'line' ? <>line at {parameter} = {witness.parameter}</>
        : <>plane since {spatialCoordinates(object.normal)} · {spatialCoordinates(witness.point)} = {spatialDot(object.normal, witness.point)}</>}.</p>;
}
