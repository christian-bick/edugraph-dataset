import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {Matrix} from '../../../types/matrix-problems.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {matrixLawEvidence} from '../../../types/problem-guards/matrix-product-law.ts';
import type {MatrixProductLawProblem} from '../../../types/problems.ts';
import {MatrixProductLawsGeneratorSchema, type MatrixProductLawsGeneratorConfig as Config} from './spec.ts';

const choose = <T>(v: readonly T[]): T => v[Math.floor(random() * v.length)]!;
const integer = () => Math.floor(random() * 7) - 3;
const nonzero = () => choose([-3, -2, -1, 1, 2, 3]);
const transpose = (a: Matrix): Matrix => a[0]!.map((_, j) => a.map(row => row[j]!));
export class MatrixProductLawsGenerator implements ProblemGenerator<MatrixProductLawProblem, Config> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = MatrixProductLawsGeneratorSchema;
    generate(config: Config): ProblemStub<MatrixProductLawProblem> {
        validateConfigFields('matrix-product-laws', config, ['profile']);
        const {profile} = config;
        if (profile !== 'refutation' && profile !== 'associativity' && profile !== 'distributivity') {
            throw new GeneratorValidationError('matrix-product-laws', 'Unknown matrix-law profile.');
        }
        const d = integer(), t = nonzero();
        let a: Matrix, b: Matrix;
        if (choose([true, false])) {
            // Unequal diagonal entries scale a nonzero off-diagonal entry differently in AB and BA.
            a = [[d, 0], [0, d + t]];
            b = [[integer(), nonzero()], [integer(), integer()]];
        } else {
            // For an upper triangular A, the lower-left entry of B changes (AB)11 by a nonzero product.
            a = [[d, nonzero()], [0, d]];
            b = [[integer(), integer()], [nonzero(), integer()]];
        }
        if (choose([true, false])) [a, b] = [transpose(a), transpose(b)];
        if (choose([true, false])) [a, b] = [b, a];
        const c = [[integer(), nonzero()], [integer(), integer()]];
        const distribution = choose(['left-distributivity', 'right-distributivity'] as const);
        const identity = profile === 'associativity' ? 'associativity' : profile === 'distributivity' ? distribution
            : choose(['associativity', distribution] as const);
        return {data: matrixLawEvidence(a, b, c, identity)};
    }
}
