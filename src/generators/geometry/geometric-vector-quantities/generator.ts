import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {PlaneVector} from '../../../types/geometric-vector-pair-problems.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {GeometricVectorQuantityProblem} from '../../../types/problems.ts';
import {geometricVectorQuantity} from '../../../types/problem-guards/vector-quantity.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {GeometricVectorQuantitiesGeneratorSchema, type GeometricVectorQuantitiesGeneratorConfig} from './spec.ts';

export class GeometricVectorQuantitiesGenerator implements ProblemGenerator<GeometricVectorQuantityProblem, GeometricVectorQuantitiesGeneratorConfig> {
    type = 'shape' as const;
    schema = GeometricVectorQuantitiesGeneratorSchema;
    generate(config: GeometricVectorQuantitiesGeneratorConfig): ProblemStub<GeometricVectorQuantityProblem> {
        validateConfigFields('geometric-vector-quantities', config, ['focus']);
        const {focus} = config;
        if (focus !== 'quantity' && focus !== 'notation' && focus !== 'displacement') {
            throw new GeneratorValidationError('geometric-vector-quantities', 'Select a physical vector, its symbols or its coordinate displacement.');
        }
        const initial: PlaneVector = focus === 'displacement'
            ? [pick([-3, -2, -1, 1, 2, 3]), pick([-3, -2, -1, 1, 2, 3])] : [randomInteger(-3, 3), randomInteger(-3, 3)];
        const [dx, dy] = pick([[3, 4], [4, 3], [0, 3], [4, 0], [6, 8]] as const);
        const terminal: PlaneVector = [initial[0] + dx * pick([-1, 1]), initial[1] + dy * pick([-1, 1])];
        const quantity = pick(['velocity', 'displacement', 'force'] as const);
        return {data: geometricVectorQuantity(quantity, pick(['u', 'v', 'w'] as const), initial, terminal,
            randomInteger(1, 3), randomInteger(2, 18))};
    }
}
