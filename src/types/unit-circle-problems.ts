import type {PlaneCoordinatePair} from './geometry-problems.ts';

/** Directed angles count exact twelfths of π and retain their unit-circle endpoints. */
export type UnitCircleProblem = Readonly<{
    function: 'sine' | 'cosine' | 'tangent';
    relation: 'radian' | 'extension' | 'reflection' | 'rotation' | 'parity' | 'period';
    inputTwelfths: number;
    referenceTwelfths: number;
    endpoint: PlaneCoordinatePair;
    referenceEndpoint: PlaneCoordinatePair;
    expression: 'π − x' | '2π − x' | 'π + x' | '−x' | 'x + π' | 'x + 2π' | 'θ';
}>;
