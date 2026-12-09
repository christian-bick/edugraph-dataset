import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {MatrixLinearSystemsProblem} from '../../../types/problems.ts';
import {affineScalar} from '../../../types/problem-guards/algebra-affine.ts';
import {inverseLinearSystem, representLinearSystem} from '../../../types/problem-guards/matrix-linear-system.ts';
import {squareMatrixCase} from '../../../types/problem-guards/square-matrix.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {MatrixLinearSystemsGeneratorSchema, type MatrixLinearSystemsGeneratorConfig} from './spec.ts';

const nonzero = () => pick([-3,-2,-1,1,2,3]);
const scalar = () => affineScalar(BigInt(randomInteger(-8,9)), BigInt(pick([1,1,2,3])));
function rotated<T>(values: readonly T[], start: number) {
    return [...values.slice(start), ...values.slice(0,start)];
}
function symbols(count: number) {
    const pool = pick([['x','y','z','w'],['a','b','c','d'],['p','q','r','s']]);
    return rotated(pool.slice(0,count), randomInteger(0,count-1));
}
const order = (n: number) => rotated(Array.from({length:n}, (_, i) => i), randomInteger(0,n-1));

function generalSystem() {
    const rows = randomInteger(2,4), cols = randomInteger(2,4);
    const coefficients = Array.from({length: rows}, () => Array.from({length: cols}, nonzero));
    coefficients[0]![randomInteger(0,cols-1)] = 0;
    return representLinearSystem(symbols(cols), coefficients, coefficients.map(() => [scalar()]), order(cols));
}
function solvedSystem(size: number) {
    // Strict diagonal dominance makes A invertible, independently of the chosen right-hand side.
    const coefficients = Array.from({length:size}, (_, i) => {
        const row = Array.from({length:size}, (_, j) => j === i ? 0 : j === (i+1) % size ? nonzero() : randomInteger(-2,2));
        row[i] = pick([-1,1]) * (randomInteger(1,3) + row.reduce((sum, n) => sum + Math.abs(n), 0));
        return row;
    });
    const matrix = squareMatrixCase(coefficients);
    if (matrix.kind !== 'invertible') throw new GeneratorValidationError('matrix-linear-systems', 'The strictly diagonally dominant coefficient matrix must be invertible.');
    return inverseLinearSystem(matrix, symbols(size), coefficients.map(() => [scalar()]), order(size));
}
export class MatrixLinearSystemsGenerator implements ProblemGenerator<MatrixLinearSystemsProblem, MatrixLinearSystemsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = MatrixLinearSystemsGeneratorSchema;
    generate(config: MatrixLinearSystemsGeneratorConfig): ProblemStub<MatrixLinearSystemsProblem> {
        validateConfigFields('matrix-linear-systems', config, ['relation']);
        if (config.relation !== 'representation' && config.relation !== 'inverse-system') {
            throw new GeneratorValidationError('matrix-linear-systems', 'Choose a system representation or an inverse solution.');
        }
        const hand = solvedSystem(2), tool = solvedSystem(pick([3,4]));
        const encoding = config.relation === 'representation' ? generalSystem() : tool.system;
        return {data: {encoding,hand,tool}};
    }
}
