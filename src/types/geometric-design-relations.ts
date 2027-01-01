import type {PlaneCoordinatePair} from './geometry-problems.ts';

export type DesignSegment = readonly [PlaneCoordinatePair, PlaneCoordinatePair];
export type DesignDimensions = readonly [width: number, height: number];

export type GeometricDesignRelationProblem = Readonly<{kind: 'geometric-design-relations'}> & (
    | Readonly<{task: 'mirror'; left: DesignSegment; right: DesignSegment}>
    | Readonly<{task: 'fit'; opening: DesignDimensions; part: DesignDimensions}>
    | Readonly<{task: 'scale'; room: DesignDimensions; plan: DesignDimensions; centimetersPerMeter: number}>
    | Readonly<{task: 'parallel' | 'perpendicular'; reference: DesignSegment; proposed: DesignSegment}>
);

export function designDirection([[x, y], [u, v]]: DesignSegment): PlaneCoordinatePair {
    return [u - x, v - y];
}

export function crossProductTerms(first: PlaneCoordinatePair, second: PlaneCoordinatePair): readonly [number, number] {
    return [first[0] * second[1], first[1] * second[0]];
}
