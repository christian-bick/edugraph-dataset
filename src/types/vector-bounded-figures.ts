import type {SpatialTriple} from './spatial-vector-configurations.ts';

export type FigureVertex = Readonly<{name: string; point: SpatialTriple}>;
export type FigureEdge = Readonly<{start: FigureVertex; end: FigureVertex; direction: SpatialTriple}>;
export type FigureRouteStep = Readonly<{edge: 'AB' | 'BC' | 'CG'; direction: SpatialTriple; factor: number}>;
export type VectorBoundedFigureProblem = Readonly<{
    dimension: 2 | 3;
    vertices: readonly FigureVertex[];
}> & (Readonly<{
    profile: 'recover';
    route: readonly FigureRouteStep[];
    result: FigureVertex;
}> | Readonly<{
    profile: 'parallel' | 'perpendicular';
    edges: readonly [FigureEdge, FigureEdge];
    dot: number;
    parallelFactor: number | null;
}>);
