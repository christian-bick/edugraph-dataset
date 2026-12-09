import type {PlaneCoordinatePair as Pair} from './geometry-problems.ts';

/** A,O,C and B,O,D lie on two crossing lines. SSS uses a separate apex P across CD. */
export type TriangleCriteriaProblem = Readonly<{
    kind: 'triangle-criteria-relations';
    criterion:
        | 'sss-congruence'
        | 'sas-congruence'
        | 'asa-congruence'
        | 'aa-similarity'
        | 'sas-similarity'
        | 'sss-similarity';
    scale: number;
    points: Readonly<Record<'A' | 'B' | 'C' | 'D' | 'O' | 'X', Pair> & {P?: Pair}>;
    givenAngleA: number;
    exteriorAngleC: number;
    sideAB: number;
    sideCD: number;
}>;
