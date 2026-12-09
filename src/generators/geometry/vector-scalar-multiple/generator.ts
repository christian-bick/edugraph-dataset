import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {ScaledVectorProblem} from '../../../types/problems.ts';
import {VectorScalarMultipleGeneratorSchema, type VectorScalarMultipleGeneratorConfig} from './spec.ts';

const pick = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;
const vectors = [[3, 4], [4, 3], [0, 4], [4, 0], [1.5, 2], [2, 1.5]] as const;
const nonzero = [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2] as const;

export class VectorScalarMultipleGenerator implements ProblemGenerator<ScaledVectorProblem, VectorScalarMultipleGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = VectorScalarMultipleGeneratorSchema;

    generate(config: VectorScalarMultipleGeneratorConfig) {
        validateConfigFields('vector-scalar-multiple', config, ['quantity']);
        const {quantity} = config;
        if (!quantity) throw new GeneratorValidationError('vector-scalar-multiple', 'Choose the quantity to find.');
        const [u, v] = pick(vectors);
        const x = u && u * pick([-1, 1]), y = v && v * pick([-1, 1]);
        const scalar = pick(quantity === 'direction' ? nonzero : [...nonzero, 0, 0]);
        const magnitude = Math.hypot(x, y);
        const direction: ScaledVectorProblem['direction'] = scalar === 0 ? 'none' : scalar < 0 ? 'opposite' : 'same';
        const data: ScaledVectorProblem = {
            vector: [x, y], scalar, product: [scalar * x || 0, scalar * y || 0],
            magnitude, productMagnitude: Math.abs(scalar) * magnitude, direction
        };
        return {data};
    }
}

export default new VectorScalarMultipleGenerator();
