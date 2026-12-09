import {validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {SquareMatrixInvertibilityProblem} from '../../../types/problems.ts';
import {squareMatrixCase} from '../../../types/problem-guards/square-matrix.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {SquareMatrixInvertibilityGeneratorSchema, type SquareMatrixInvertibilityGeneratorConfig} from './spec.ts';

function draw(order: number) {
    const diagonal = Array.from({length: order}, () => pick([-4,-3,-2,-1,1,2,3,4]));
    const matrix = diagonal.map((d, row) => diagonal.map((_, col) => row === col ? d : 0));
    // Two bidiagonal shears and a row permutation preserve invertibility.
    for (let i = order - 1; i > 0; i--) {
        const sign = pick([-1,1]);
        matrix[i] = matrix[i]!.map((v, j) => v + sign * matrix[i - 1]![j]!);
    }
    for (let j = order - 1; j > 0; j--) {
        const sign = pick([-1,1]);
        for (const row of matrix) row[j] = row[j]! + sign * row[j-1]!;
    }
    const swap = randomInteger(0, order-1);
    [matrix[0], matrix[swap]] = [matrix[swap]!, matrix[0]!];
    if (pick([true,false])) return squareMatrixCase(matrix);
    // Impose a known dependence among columns; its coefficients witness A v = 0.
    const kernel = Array<number>(order).fill(0);
    kernel[0] = pick([-2,-1,1,2]);
    if (order > 2) kernel[1] = pick([-1,0,1]);
    kernel[order-1] = -1;
    for (const row of matrix) row[order-1] = row.slice(0,-1).reduce((sum, entry, j) => sum + entry * kernel[j]!, 0);
    return squareMatrixCase(matrix, kernel);
}

export class SquareMatrixInvertibilityGenerator implements ProblemGenerator<SquareMatrixInvertibilityProblem, SquareMatrixInvertibilityGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = SquareMatrixInvertibilityGeneratorSchema;
    generate(config: SquareMatrixInvertibilityGeneratorConfig): ProblemStub<SquareMatrixInvertibilityProblem> {
        validateConfigFields('square-matrix-invertibility', config, []);
        return {data: {twoByTwo: draw(2), higherOrder: draw(pick([3,4]))}};
    }
}
