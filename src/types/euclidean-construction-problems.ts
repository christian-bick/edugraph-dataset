export type ConstructionKind =
    | 'copy-segment'
    | 'copy-angle'
    | 'perpendicular'
    | 'parallel'
    | 'perpendicular-bisector'
    | 'segment-midpoint'
    | 'angle-bisector'
    | 'inscribed-triangle'
    | 'inscribed-square'
    | 'inscribed-hexagon'
    | 'incircle'
    | 'circumcircle'
    | 'exterior-tangent';
export type ConstructionPair = readonly [string, string];
export type ConstructionPoint = Readonly<{x: number; y: number}>;
export type ConstructionStroke = Readonly<{kind: 'line' | 'ray' | 'segment'; id: string; through: ConstructionPair}>;
export type ConstructionCircle = Readonly<{kind: 'circle'; id: string; center: string; span: ConstructionPair}>;
export type ConstructionFold = Readonly<{
    kind: 'fold';
    id: string;
    axis: ConstructionPair;
    align:
        | Readonly<{points: ConstructionPair}>
        | Readonly<{throughPoints: ConstructionPair}>
        | Readonly<{strokes: ConstructionPair; through: string}>;
    /** Labeled points copied across the crease. */
    images: readonly ConstructionPair[];
}>;
export type ConstructionStep =
    | ConstructionStroke
    | ConstructionCircle
    | ConstructionFold
    | Readonly<{
          kind: 'intersection';
          on: ConstructionPair;
          points: readonly string[];
          selection?: 'opposite-side-of-BP-from-A' | 'below-target-ray' | 'other-than-O';
      }>;
export type ConstructionMark =
    | Readonly<{kind: 'equal-length'; segments: readonly ConstructionPair[]}>
    | Readonly<{kind: 'equal-angle'; angles: readonly (readonly [string, string, string])[]}>
    | Readonly<{kind: 'right-angle'; corner: readonly [string, string, string]}>
    | Readonly<{kind: 'parallel'; lines: readonly ConstructionPair[]}>;

/** Every operation references its mathematical inputs; coordinates are realizations of these dependencies. */
export type EuclideanConstructionProblem = Readonly<{
    result: ConstructionKind;
    method: 'straightedge-compass' | 'fold';
    points: Readonly<Record<string, ConstructionPoint>>;
    givenPoints: readonly string[];
    givenStrokes: readonly ConstructionStroke[];
    givenCircles?: readonly ConstructionCircle[];
    steps: readonly ConstructionStep[];
    resultStrokes: readonly ConstructionStroke[];
    resultCircles?: readonly ConstructionCircle[];
    resultPoints: readonly string[];
    marks: readonly ConstructionMark[];
}>;
