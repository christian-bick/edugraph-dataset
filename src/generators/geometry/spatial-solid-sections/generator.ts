import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {
    SectionVector3 as Point,
    SpatialSectionPlane as Plane,
    SpatialSectionSolid
} from '../../../types/spatial-section-problems.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {SpatialSectionProblem} from '../../../types/problems.ts';
import {pick} from '../../ratio/helpers.ts';
import {SpatialSolidSectionsGeneratorSchema, type SpatialSolidSectionsGeneratorConfig as Config} from './spec.ts';

const generatorId = 'spatial-solid-sections';

type Slice = Pick<SpatialSectionProblem, 'section' | 'plane' | 'orientation'>;
const u: Point = [1, 0, 0],
    v: Point = [0, 1, 0],
    up: Point = [0, 0, 1];
const horizontal = (z: number): Plane => ({origin: [0, 0, z], u, v});
const vertical = (z: number): Plane => ({origin: [0, 0, z], u, v: up});
const circle = (radius: number): SpatialSectionProblem['section'] => ({shape: 'circle', semiU: radius, semiV: radius});

function polyhedron(
    kind: 'triangular-prism' | 'triangular-pyramid',
    r: number,
    h: number
): {solid: SpatialSectionSolid} & Slice {
    const base = [
            [-r, -r, 0],
            [r, -r, 0],
            [0, r, 0]
        ] as const,
        solid = {kind, base, height: h};
    const fraction = pick([1 / 3, 1 / 2, 2 / 3]),
        z = h * fraction;
    if (pick([true, false])) {
        const k = kind === 'triangular-pyramid' ? 1 - fraction : 1;
        const vertices = base.map(([x, y]): Point => [x * k, y * k, z]);
        return {solid, orientation: 'horizontal', plane: horizontal(z), section: {shape: 'triangle', vertices}};
    }
    if (kind === 'triangular-prism') {
        const vertices: Point[] = [
            [-r / 2, 0, 0],
            [r / 2, 0, 0],
            [r / 2, 0, h],
            [-r / 2, 0, h]
        ];
        return {solid, orientation: 'vertical', plane: vertical(h / 2), section: {shape: 'rectangle', vertices}};
    }
    // The plane y + (r/h)z = 0 goes through four edge midpoints on this tetrahedron.
    const norm = Math.hypot(r, h);
    const plane: Plane = {origin: [0, -r / 4, h / 4], u, v: [0, -r / norm, h / norm]};
    const vertices: Point[] = [
        [-r / 2, 0, 0],
        [r / 2, 0, 0],
        [r / 2, -r / 2, h / 2],
        [-r / 2, -r / 2, h / 2]
    ];
    return {solid, orientation: 'oblique', plane, section: {shape: 'rectangle', vertices}};
}
function roundSolid(kind: 'cone' | 'cylinder', r: number, h: number): {solid: SpatialSectionSolid} & Slice {
    const solid = {kind, radius: r, height: h};
    const orientation =
        kind === 'cone' ? pick(['horizontal', 'vertical'] as const) : pick(['horizontal', 'vertical', 'oblique'] as const);
    if (orientation === 'horizontal') {
        const fraction = pick([1 / 3, 1 / 2, 2 / 3]);
        return {
            solid,
            orientation,
            plane: horizontal(h * fraction),
            section: circle(kind === 'cone' ? r * (1 - fraction) : r)
        };
    }
    if (orientation === 'vertical') {
        const vertices: Point[] =
            kind === 'cone'
                ? [
                      [-r, 0, 0],
                      [r, 0, 0],
                      [0, 0, h]
                  ]
                : [
                      [-r, 0, 0],
                      [r, 0, 0],
                      [r, 0, h],
                      [-r, 0, h]
                  ];
        return {
            solid,
            orientation,
            plane: vertical(h / 2),
            section: {shape: kind === 'cone' ? 'triangle' : 'rectangle', vertices}
        };
    }
    const slope = pick([0.5, -0.75]),
        norm = Math.hypot(1, slope);
    return {
        solid,
        orientation,
        plane: {origin: [0, 0, h / 2], u: [1 / norm, 0, slope / norm], v},
        section: {shape: 'ellipse', semiU: r * norm, semiV: r}
    };
}
function sphere(r: number): {solid: SpatialSectionSolid} & Slice {
    const orientation = pick(['horizontal', 'oblique'] as const),
        d = r * pick([0, 0.5, 0.75]);
    const plane: Plane =
        orientation === 'horizontal' ? horizontal(d) : {origin: [0.6 * d, 0, 0.8 * d], u: [0.8, 0, -0.6], v};
    return {solid: {kind: 'sphere', radius: r}, orientation, plane, section: circle(Math.sqrt(r * r - d * d))};
}
export class SpatialSolidSectionsGenerator implements ProblemGenerator<SpatialSectionProblem, Config> {
    type = 'shape' as const;
    schema = SpatialSolidSectionsGeneratorSchema;
    generate(config: Config): ProblemStub<SpatialSectionProblem> {
        validateConfigFields(generatorId, config, ['solid']);
        const r = pick([2, 3, 4]),
            h = pick([3 * r, 4 * r]);
        const solid = config.solid;
        let slice: {solid: SpatialSectionSolid} & Slice;
        switch (solid) {
            case 'triangular-prism':
            case 'triangular-pyramid':
                slice = polyhedron(solid, r, h);
                break;
            case 'cylinder':
            case 'cone':
                slice = roundSolid(solid, r, h);
                break;
            case 'sphere':
                slice = sphere(r);
                break;
            default:
                throw new GeneratorValidationError(generatorId, 'Choose a supported solid for this cutting plane.');
        }
        return {data: {kind: 'spatial-solid-sections', ...slice}};
    }
}
export default new SpatialSolidSectionsGenerator();
