import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AxisAnchor, SymmetryAxis, SymmetryPolygon} from '../../../types/plane-classification-problems.ts';
import type {PlaneCoordinatePair as Point} from '../../../types/geometry-problems.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {PolygonSymmetryProblem} from '../../../types/problems.ts';
import {pick} from '../../ratio/helpers.ts';
import {
    PolygonSymmetryRelationsGeneratorSchema,
    type PolygonSymmetryRelationsGeneratorConfig as Config
} from './spec.ts';

const generatorId = 'polygon-symmetry-relations';

const vertex = (index: number): AxisAnchor => ({kind: 'vertex', index});
const midpoint = (index: number): AxisAnchor => ({kind: 'midpoint', index});

function polygonGeometry(polygon: SymmetryPolygon): Omit<PolygonSymmetryProblem, 'kind' | 'polygon'> {
    switch (polygon) {
        case 'rectangle': {
            const w = pick([6, 8, 10]),
                h = pick([2, 3, 4]);
            return {
                vertices: [
                    [0, 0],
                    [w, 0],
                    [w, h],
                    [0, h]
                ],
                center: [w / 2, h / 2],
                rotations: [0, 180],
                axes: [
                    [midpoint(0), midpoint(2)],
                    [midpoint(1), midpoint(3)]
                ]
            };
        }
        case 'parallelogram': {
            const w = pick([7, 8, 9]),
                slant = pick([2, 3]),
                h = 4;
            return {
                vertices: [
                    [0, 0],
                    [w, 0],
                    [w + slant, h],
                    [slant, h]
                ],
                center: [(w + slant) / 2, h / 2],
                rotations: [0, 180],
                axes: []
            };
        }
        case 'trapezoid': {
            const w = pick([8, 10, 12]),
                inset = pick([0, 1, 2, 3]),
                h = pick([3, 4, 5]);
            return {
                vertices: [
                    [0, 0],
                    [w, 0],
                    [w - 4 + inset, h],
                    [inset, h]
                ],
                rotations: [0],
                axes: inset === 2 ? [[midpoint(0), midpoint(2)]] : []
            };
        }
        case 'regular': {
            const n = pick([3, 4, 5, 6, 8]),
                r = pick([3, 4, 5]),
                phase = pick([0, Math.PI / n]);
            const vertices = Array.from(
                {length: n},
                (_, i): Point => [r * Math.cos(phase + (2 * Math.PI * i) / n), r * Math.sin(phase + (2 * Math.PI * i) / n)]
            );
            const axes: SymmetryAxis[] = [];
            if (n % 2 === 1) {
                for (let i = 0; i < n; i++) axes.push([vertex(i), midpoint((i + (n - 1) / 2) % n)]);
            } else {
                for (let i = 0; i < n / 2; i++)
                    axes.push([vertex(i), vertex(i + n / 2)], [midpoint(i), midpoint(i + n / 2)]);
            }
            return {vertices, center: [0, 0], rotations: vertices.map((_, i) => (360 * i) / n), axes};
        }
        default:
            throw new GeneratorValidationError(generatorId, 'Choose a supported polygon family.');
    }
}
export class PolygonSymmetryRelationsGenerator implements ProblemGenerator<PolygonSymmetryProblem, Config> {
    type = 'shape' as const;
    schema = PolygonSymmetryRelationsGeneratorSchema;
    generate(config: Config): ProblemStub<PolygonSymmetryProblem> {
        validateConfigFields(generatorId, config, ['polygon']);
        const polygon = config.polygon!;
        return {data: {kind: 'polygon-symmetry-relations', polygon, ...polygonGeometry(polygon)}};
    }
}
export default new PolygonSymmetryRelationsGenerator();
