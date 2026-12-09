import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {CoordinatePolygonMeasuresProblem} from '../../../types/problems.ts';
import {coordinatePolygonMeasures} from '../../../types/problem-guards/coordinate-measures.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {CoordinatePolygonMeasuresGeneratorSchema, type CoordinatePolygonMeasuresGeneratorConfig} from './spec.ts';

type Vertices = readonly (readonly [number, number])[];
const perimeters: readonly Vertices[] = [
    [[0, 0], [4, 0], [7, 4], [4, 8], [0, 8]],
    [[0, 0], [4, 0], [4, 4], [2, 3], [0, 4]],
    [[0, 0], [3, 4], [0, 8], [-3, 4]],
    [[0, 0], [3, 0], [4, 2], [1, 3]]
];
const triangles: readonly Vertices[] = [
    [[0, 0], [4, 0], [6, 3]], [[0, 0], [3, 0], [-2, 5]], [[0, 1], [2, 4], [5, 0]]
];
const rectangles: readonly Vertices[] = [
    [[0, 0], [2, 1], [0, 5], [-2, 4]],
    [[0, 0], [3, 4], [-1, 7], [-4, 3]],
    [[0, 0], [4, 0], [4, 3], [0, 3]]
];

export class CoordinatePolygonMeasuresGenerator implements ProblemGenerator<CoordinatePolygonMeasuresProblem, CoordinatePolygonMeasuresGeneratorConfig> {
    type = 'shape' as const;
    schema = CoordinatePolygonMeasuresGeneratorSchema;

    generate(config: CoordinatePolygonMeasuresGeneratorConfig): ProblemStub<CoordinatePolygonMeasuresProblem> {
        validateConfigFields('coordinate-polygon-measures', config, ['measure']);
        const {measure} = config;
        if (measure !== 'perimeter' && measure !== 'triangle-area' && measure !== 'rectangle-area') {
            throw new GeneratorValidationError('coordinate-polygon-measures', 'Select a polygon perimeter, triangle area or rectangle area.');
        }
        const template = pick(measure === 'perimeter' ? perimeters : measure === 'triangle-area' ? triangles : rectangles);
        const tx = randomInteger(-4, 2), ty = randomInteger(-4, 2), reflect = pick([-1, 1]);
        const vertices = template.map(([x, y]) => ({x: x + tx, y: reflect * y + ty}));
        return {data: coordinatePolygonMeasures(measure, vertices)};
    }
}
