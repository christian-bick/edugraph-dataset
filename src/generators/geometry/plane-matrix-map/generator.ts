import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {PlaneCoordinatePair} from '../../../types/geometry-problems.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {PlaneMatrixMapProblem} from '../../../types/problems.ts';
import {PlaneMatrixMapGeneratorSchema, type PlaneMatrixMapGeneratorConfig} from './spec.ts';

const integer = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));
const matrices: readonly PlaneMatrixMapProblem['matrix'][] = [
    [[2, 0], [0, 1]], [[0, -1], [1, 0]], [[1, 1], [0, 2]],
    [[-1, 0], [0, 2]], [[0, 1], [2, 0]], [[1, 1], [1, -1]],
    [[1, 0], [0, 0]], [[0, 0], [0, 1]], [[1, 1], [-1, -1]]
];

export class PlaneMatrixMapGenerator implements ProblemGenerator<PlaneMatrixMapProblem, PlaneMatrixMapGeneratorConfig> {
    type = 'shape' as const;
    schema = PlaneMatrixMapGeneratorSchema;

    generate(config: PlaneMatrixMapGeneratorConfig) {
        validateConfigFields('plane-matrix-map', config, ['profile']);
        if (!config.profile) throw new GeneratorValidationError('plane-matrix-map', 'Choose a drawing or area-factor profile.');
        const x = integer(-4, 1), y = integer(-4, 1);
        const width = integer(2, 4), height = integer(2, 4);
        const triangle = integer(0, 1) === 0;
        const original: PlaneCoordinatePair[] = [[x, y], [x + width, y]];
        if (!triangle) original.push([x + width, y + height]);
        original.push([x, y + height]);
        const matrix = matrices[integer(0, matrices.length - 1)]!;
        const [[a, b], [c, d]] = matrix;
        const image = original.map(([u, v]): PlaneCoordinatePair => [a * u + b * v || 0, c * u + d * v || 0]);
        const determinant = a * d - b * c || 0;
        const originalArea = width * height / (triangle ? 2 : 1);
        return {data: {matrix, original, image, determinant, originalArea, imageArea: originalArea * Math.abs(determinant)}};
    }
}

export default new PlaneMatrixMapGenerator();
