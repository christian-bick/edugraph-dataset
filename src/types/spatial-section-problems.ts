export type SectionVector3 = readonly [number, number, number];
export type SpatialSectionSolid =
    | Readonly<{
          kind: 'triangular-prism' | 'triangular-pyramid';
          base: readonly [SectionVector3, SectionVector3, SectionVector3];
          height: number;
      }>
    | Readonly<{kind: 'cylinder' | 'cone'; radius: number; height: number}>
    | Readonly<{kind: 'sphere'; radius: number}>;

/** The origin lies in the cutting plane. The unit vectors u and v form its orthogonal face-on axes. */
export type SpatialSectionPlane = Readonly<{origin: SectionVector3; u: SectionVector3; v: SectionVector3}>;
export type SpatialSectionProblem = Readonly<{
    kind: 'spatial-solid-sections';
    solid: SpatialSectionSolid;
    orientation: 'horizontal' | 'vertical' | 'oblique';
    plane: SpatialSectionPlane;
    section:
        | Readonly<{shape: 'triangle' | 'rectangle'; vertices: readonly SectionVector3[]}>
        | Readonly<{shape: 'circle' | 'ellipse'; semiU: number; semiV: number}>;
}>;
