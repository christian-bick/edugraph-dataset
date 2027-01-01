export type SolidMotionPoint = readonly [x: number, y: number, z: number];
export type SolidMotionBox = Readonly<{origin: SolidMotionPoint; lengths: SolidMotionPoint}>;
export type SolidMotionArrow = Readonly<{tail: SolidMotionPoint; tip: SolidMotionPoint}>;
export type MarkedMotionSolid = Readonly<{box: SolidMotionBox; arrow: SolidMotionArrow}>;

export type SolidRigidMotion =
    | Readonly<{kind: 'rotation'; axisThrough: readonly [x: number, y: number]; quarterTurn: 1 | -1}>
    | Readonly<{kind: 'reflection'; axis: 'x' | 'y'; coordinate: number}>
    | Readonly<{kind: 'translation'; displacement: SolidMotionPoint}>;

/** An axis-aligned box and a directed top-face segment, with the exact image of both under one rigid motion. */
export type SolidRigidMotionProblem = Readonly<{
    kind: 'solid-rigid-motion';
    original: MarkedMotionSolid;
    motion: SolidRigidMotion;
    image: MarkedMotionSolid;
}>;
