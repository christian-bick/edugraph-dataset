import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {spatialAdd, spatialDot, spatialScale, spatialSubtract} from '../../../types/spatial-affine-objects.ts';
import type {SpatialTriple} from '../../../types/spatial-vector-configurations.ts';
import type {FigureEdge, FigureRouteStep, FigureVertex, VectorBoundedFigureProblem} from '../../../types/vector-bounded-figures.ts';
import {type VectorBoundedFiguresGeneratorConfig, VectorBoundedFiguresGeneratorSchema} from './spec.ts';

const id = 'vector-bounded-figures';
const integer = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));

export class VectorBoundedFiguresGenerator implements ProblemGenerator<VectorBoundedFigureProblem, VectorBoundedFiguresGeneratorConfig> {
    type = 'shape' as const;
    schema = VectorBoundedFiguresGeneratorSchema;

    generate(config: VectorBoundedFiguresGeneratorConfig): ProblemStub<VectorBoundedFigureProblem> {
        validateConfigFields(id, config, ['dimension', 'profile']);
        const {dimension, profile} = config;
        if (!dimension || !profile) throw new GeneratorValidationError(id, 'Choose a figure dimension and an edge relation.');
        const first: SpatialTriple = [integer(-3, 3), integer(-3, 3), dimension === 3 ? integer(-3, 3) : 0];
        const u: SpatialTriple = [integer(1, 3), 0, 0], v: SpatialTriple = [profile === 'perpendicular' ? integer(0, 2) : integer(-2, 2), integer(1, 3), 0];
        const w: SpatialTriple = [integer(-2, 2), integer(-1, 1), integer(1, 3)];
        const m = integer(2, 3), n = integer(1, 3), k = integer(1, 3);
        const horizontal = spatialScale(u, m), incline = spatialScale(v, n), depth = spatialScale(w, k);
        const b = spatialAdd(first, horizontal), d = spatialAdd(first, incline);
        const rise: SpatialTriple = [0, profile === 'parallel' ? integer(0, 1) : 0, 0];
        const c = spatialAdd(spatialAdd(b, incline), rise);
        const points = [first, b, c, d];
        if (dimension === 3) points.push(...points.slice().map(point => spatialAdd(point, depth)));
        const vertices: FigureVertex[] = points.map((point, index) => ({name: 'ABCDEFGH'[index]!, point}));
        if (profile === 'recover') {
            const route: FigureRouteStep[] = [{edge: 'AB', direction: u, factor: m}, {edge: 'BC', direction: v, factor: n}];
            if (dimension === 3) route.push({edge: 'CG', direction: w, factor: k});
            return {data: {dimension, vertices, profile, route, result: vertices[dimension === 3 ? 6 : 2]!}};
        }
        const edge = (from: number, to: number): FigureEdge => ({start: vertices[from]!, end: vertices[to]!, direction: spatialSubtract(points[to]!, points[from]!)});
        const left = edge(0, 1), right = profile === 'parallel' ? (dimension === 3 ? edge(6, 7) : edge(2, 3)) : edge(0, 3);
        return {data: {dimension, vertices, profile, edges: [left, right], dot: spatialDot(left.direction, right.direction),
            parallelFactor: profile === 'parallel' && !rise[1] ? -1 : null}};
    }
}
