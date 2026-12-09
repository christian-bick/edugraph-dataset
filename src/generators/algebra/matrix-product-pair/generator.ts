import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import {integerMatrixProduct} from '../../../types/matrix-product-arithmetic.ts';
import type {Matrix} from '../../../types/matrix-problems.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {MatrixProductProblem} from '../../../types/problems.ts';
import {MatrixProductPairGeneratorSchema, type MatrixProductPairGeneratorConfig} from './spec.ts';

const integer = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));
const matrix = (m: number, n: number): Matrix => Array.from({length: m}, () =>
    Array.from({length: n}, () => integer(-4, 5)));

export class MatrixProductPairGenerator implements ProblemGenerator<MatrixProductProblem, MatrixProductPairGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = MatrixProductPairGeneratorSchema;

    generate(config: MatrixProductPairGeneratorConfig) {
        validateConfigFields('matrix-product-pair', config, ['shape']);
        const {shape} = config;
        if (!shape) throw new GeneratorValidationError('matrix-product-pair', 'Choose a shape for the product.');
        const inner = integer(2, 4), rows = integer(2, 4), columns = shape === 'matrix' ? integer(2, 4) : 1;
        const left = matrix(rows, inner);
        const right = matrix(inner, columns);
        return {data: integerMatrixProduct(left, right)};
    }
}

export default new MatrixProductPairGenerator();
